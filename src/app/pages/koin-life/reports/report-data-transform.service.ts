import { Injectable } from '@angular/core'
import {
  customMap,
  IReportConfigs,
  IReportResponse,
  IReportState,
  REPORT_KEY,
} from './reports-config'

@Injectable({ providedIn: 'root' })
export class ReportDataTransformService {
  // ── Key-type detectors ──────────────────────────────────────────────

  isDateKey(key: string): boolean {
    return /((date|time)|stamp)/i.test(key)
  }

  isAmountKey(key: string): boolean {
    return (
      !this.isPercentKey(key) &&
      !this.isDateKey(key) &&
      /(amount|credit|debit|balance|total|cash|deposit|withdrawal|adjustment|variance|wat|value)/i.test(
        key,
      )
    )
  }

  isPercentKey(key: string): boolean {
    return /(percent|pct|pctg|%)/i.test(key)
  }

  // ── Formatters ──────────────────────────────────────────────────────

  formatCurrency(value: number): string {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    })
  }

  formatValue(value: any): string {
    if (value === null || value === undefined || value === 'No data found.') return 'No data found.'
    if (typeof value === 'number') {
      const formatted = Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      return value < 0 ? `-$${formatted}` : `$${formatted}`
    }
    return value
  }

  formatDate(date: Date): string {
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    const dd = String(date.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  parseNumericValue(value: any): number {
    if (typeof value === 'number') return value
    if (typeof value === 'string') {
      const parsed = parseFloat(value.replace(/[$,]/g, ''))
      return isNaN(parsed) ? 0 : parsed
    }
    return 0
  }

  // ── Row-level transformation ────────────────────────────────────────

  transformResponse(response: IReportResponse): IReportResponse {
    if (!response?.data) return response

    response.data = response.data.map((row) => {
      const transformed: Record<string, string> = { ...row }

      Object.keys(transformed).forEach((key) => {
        const value = transformed[key]
        if (value === null || typeof value === 'object') {
          transformed[key] = ''
          return
        }
        if (this.isPercentKey(key)) {
          const num = parseFloat(value)
          if (!isNaN(num)) {
            transformed[key] = num.toLocaleString(undefined, { minimumFractionDigits: 2 }) + '%'
          }
          return
        }
        if (this.isAmountKey(key)) {
          const num = parseFloat(value)
          if (!isNaN(num)) transformed[key] = this.formatCurrency(num)
        }
      })

      return transformed
    })

    return response
  }

  /**
   * Transform response with report-specific logic.
   * @param propertyName – the property name to inject for Voucher Liability rows
   */
  transformResponseWithReport(
    response: IReportResponse,
    report: IReportConfigs,
    propertyName: string,
  ): IReportResponse {
    // System Alteration Report must be shown as-is
    if (report.key !== REPORT_KEY.SYSTEM_ALTERATION) {
      response = this.transformResponse(response)
    }

    if (report.key === REPORT_KEY.VOUCHER_LIABILITY) {
      response.data = response.data.map((row) => ({ ...row, propertyName }))
    }

    return response
  }

  // ── Summary pivot for Player Activity Summary ───────────────────────

  transformSummaryData(data: any): any[] {
    if (!data?.length) return []

    const item = data[0]
    const mapping: Record<string, string> = {
      totalDeposits: 'Total Deposit from Funding Source',
      totalWithdrawals: 'Total Withdrawals to Gaming Activity',
      totalCashIn: 'Total Deposit from Gaming Activity',
      totalCashOut: 'Total Withdrawals to Funding Source',
      totalAdjustments: 'Total Adjustments',
      totalDebit: 'Total Debit',
      totalCredit: 'Total Credit',
      transactionTotal: 'Total Transaction',
    }

    return Object.keys(mapping)
      .filter((key) => !!item[key])
      .map((key) => {
        const value = item[key] || {}
        return {
          CATEGORY: mapping[key],
          CURRENT_DAY_TOTAL: this.formatValue(value?.CURRENT_DAY_TOTAL),
          MONTH_TO_DATE_TOTALS: this.formatValue(value?.MONTH_TO_DATE_TOTALS),
          YEAR_TO_DATE_TOTALS: this.formatValue(value?.YEAR_TO_DATE_TOTALS),
          PREVIOUS_YEAR_TOTALS: this.formatValue(value?.PREVIOUS_YEAR_TOTALS),
        }
      })
  }

  // ── Grand-total extraction ──────────────────────────────────────────

  extractGrandTotal(data: any[], state: IReportState): any[] {
    state.grandTotal = null

    if (!Array.isArray(data) || data.length === 0) return data

    const lastRow = data[data.length - 1]
    const hasTotalRow = Object.keys(lastRow).some((k) =>
      /(grandtotal_|total_|prevtotal_|adjustedtotal_|finaltotal_)/i.test(k),
    )
    if (!hasTotalRow) return data

    const sampleRow = data.find((r) => r && typeof r === 'object') || {}
    const sampleKeys = Object.keys(sampleRow)
    const _customMap: Record<string, string> = customMap(Object.keys(lastRow), sampleKeys)

    const normalize = (s: string) =>
      String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')

    const totals: Record<string, string> = {}
    for (const [key, value] of Object.entries(lastRow)) {
      if (!/^(grandtotal_|total_|prevtotal_|adjustedtotal_|finaltotal_)/i.test(key)) continue
      const rawKey = key.replace(/^(grandtotal_|total_|prevtotal_|adjustedtotal_|finaltotal_)/i, '')
      const normalized = normalize(rawKey)
      let finalKey =
        _customMap[normalize(key)] || _customMap[normalize(rawKey)] || _customMap[normalized]
      if (!finalKey) {
        let match = sampleKeys.find((k) => normalize(k).includes(normalized))
        if (!match) match = sampleKeys.find((k) => normalized.includes(normalize(k)))
        finalKey = match || rawKey
      }
      totals[finalKey] = String(value ?? '')
    }

    const formattedTotals: Record<string, string> = {}
    for (const [k, v] of Object.entries(totals)) {
      const num = parseFloat(String(v).replace(/,/g, ''))
      if (isNaN(num)) {
        formattedTotals[k] = v
        continue
      }
      if (this.isPercentKey(k)) {
        formattedTotals[k] = num.toLocaleString(undefined, { minimumFractionDigits: 2 }) + '%'
      } else if (this.isAmountKey(k)) {
        formattedTotals[k] = this.formatCurrency(num)
      } else {
        formattedTotals[k] = v
      }
    }

    const mainData = data.slice(0, -1)
    if (mainData.length > 0) state.grandTotal = formattedTotals
    return mainData
  }

  // ── Voucher Liability statistics ────────────────────────────────────

  computeStatistics(data: any[]): {
    success: number
    successPercent: number
    failed: number
    failedPercent: number
  } {
    if (!Array.isArray(data)) return { success: 0, successPercent: 0, failed: 0, failedPercent: 0 }

    let successTotal = 0
    let failedTotal = 0

    data.forEach((row) => {
      const status = row.status?.toLowerCase() || ''
      const amount = parseFloat(String(row.amount || 0).replace(/[$,]/g, ''))
      if (!isNaN(amount)) {
        if (status === 'available' || status === 'redeemed') successTotal += amount
        else if (status === 'expired' || status === 'cancelled') failedTotal += amount
      }
    })

    return { success: successTotal, successPercent: 0, failed: failedTotal, failedPercent: 0 }
  }

  // ── CMS transaction totals (Audit Trail) ────────────────────────────

  calculateCMSTransactionTotals(data: any[], state: IReportState): void {
    if (!data || data.length === 0) {
      if (!state.cmsTransactionTotals) state.cmsTransactionTotals = {}
      state.cmsTransactionTotals.prevTransactionValue = 0
      state.cmsTransactionTotals.adjustedTransactionValue = 0
      state.cmsTransactionTotals.finalTransactionValue = 0
      return
    }

    let withdrawalPrev = 0,
      withdrawalAdjusted = 0,
      withdrawalFinal = 0
    let depositPrev = 0,
      depositAdjusted = 0,
      depositFinal = 0

    data.forEach((item) => {
      const isSuccessful = item.transactionStatus?.toLowerCase() === 'successful'
      if (isSuccessful) {
        if (item.transactionType === 'CMS_WITHDRAWAL') {
          withdrawalPrev += this.parseNumericValue(item.prevTransactionValue)
          withdrawalAdjusted += this.parseNumericValue(item.adjustedTransactionValue)
          withdrawalFinal += this.parseNumericValue(item.finalTransactionValue)
        } else if (item.transactionType === 'CMS_DEPOSIT') {
          depositPrev += this.parseNumericValue(item.prevTransactionValue)
          depositAdjusted += this.parseNumericValue(item.adjustedTransactionValue)
          depositFinal += this.parseNumericValue(item.finalTransactionValue)
        }
      }
    })

    if (!state.cmsTransactionTotals) state.cmsTransactionTotals = {}

    state.cmsWithdrawalTotals = {
      prevTransactionValue: this.formatCurrency(withdrawalPrev),
      adjustedTransactionValue: this.formatCurrency(withdrawalAdjusted),
      finalTransactionValue: this.formatCurrency(withdrawalFinal),
    }
    state.cmsDepositTotals = {
      prevTransactionValue: this.formatCurrency(depositPrev),
      adjustedTransactionValue: this.formatCurrency(depositAdjusted),
      finalTransactionValue: this.formatCurrency(depositFinal),
    }
  }
}

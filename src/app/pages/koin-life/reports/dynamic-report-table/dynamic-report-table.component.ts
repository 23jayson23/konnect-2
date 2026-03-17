import { Component } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import moment from 'moment'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { BreadCrumbService } from 'src/app/services/breadcrumb'
import { ConfigService } from 'src/app/services/config.service'
import { PrintService } from 'src/app/services/print.service'
import { ReportDate } from 'src/app/services/date.service'
import { Permission } from 'src/app/services/permission'
import { settingsService } from 'src/app/services/settings'
import { ReportApi } from '../reports-api'
import {
  customMap,
  getReportColumns,
  IReportConfigs,
  IReportResponse,
  IReportState,
  reportConfig,
} from '../reports-config'
import { userManagementService } from 'src/app/services/userManagement'
import { firstValueFrom } from 'rxjs'

@Component({
  standalone: false,
  selector: 'app-dynamic-report-table',
  templateUrl: './dynamic-report-table.component.html',
  styleUrls: ['./dynamic-report-table.component.scss'],
})
export class DynamicReportTableComponent {
  private key: string = '1'
  public report: IReportConfigs
  public visible: boolean = false
  public downloading: boolean = false

  private tabStates: Record<string, IReportState> = {}
  private searchTimeout: ReturnType<typeof setTimeout> | null = null
  private debounceTime: number = 200

  public activeTabKey: string
  private reportTime: 'GamingDay' | 'CalendarDay' = 'CalendarDay'
  private clientType: 'kd' | undefined = undefined
  private metadata: any

  public statusClass = {
    available: 'text-success',
    redeemed: 'text-primary',
    cancelled: 'text-danger',
    expired: 'text-warning',
  }

  public property: { id: string; name: string }

  public statistics = {
    success: 0,
    successPercent: 0,
    failed: 0,
    failedPercent: 0,
  }

  // reports pdf
  printReportTitle = ''
  printReportFields: any[] = []
  printReportData: any[] = []
  printReportTotal: any = []
  printReportId = ''
  printTotalArray: any[] = []
  printDateHeader = ''
  printHasGrandTotal = false
  printGrandTotal: any = {}
  printCMSWithdrawalTotals: any = {}
  printCMSDepositTotals: any = {}
  printPeriod = ''
  printAgingOverview: any[] = []
  printAgingHeader: any[] = []
  printAgingColumn: any[] = []
  printAgingCurrency: any[] = []
  printAgingSub: any[] = []
  printDocGen = ''
  printVersion = this.config.getProgramVersion()
  printAccountIds = ''
  printAccountIdsCount = ''
  programId = ''

  constructor(
    private activatedRoute: ActivatedRoute,
    private permission: Permission,
    private reports: ReportApi,
    private router: Router,
    private config: ConfigService,
    private reportDate: ReportDate,
    private settingsService: settingsService,
    private breadcrumbService: BreadCrumbService,
    private userManagement: userManagementService,
    private printService: PrintService,
  ) {
    this.activatedRoute.params.subscribe((_params) => {
      this.key = _params.id
    })
  }

  async ngOnInit() {
    // Initialize metadata and determine client type
    this.metadata = this.config.getMetadataConfig()
    this.clientType = this.metadata?.client === 'lnw' ? 'kd' : undefined

    // Initialize property from metadata with fallbacks
    this.property = {
      id: this.metadata?.property?.id || '',
      name: this.metadata?.property?.name || '',
    }

    this.report = this.getReportConfig(this.key)
    if (!this.report) this.router.navigate(['../'])
    this.visible = this.reportAccess(this.report.code)
    if (!this.visible) this.router.navigate(['../'])
    firstValueFrom(this.userManagement.getModuleList()).then((response) => {
      this.programId = response.data.find((program) =>
        ['koin life', 'koin pay', 'koinlife', 'koinpay'].includes(
          program.programName.toLowerCase(),
        ),
      ).programId
    })
    // Update breadcrumb with the actual report name
    const currentUrl = this.router.url.split('?')[0]
    this.breadcrumbService.updateBreadcrumbTitle(currentUrl, this.report.name)

    // Apply client-specific columns if variant exists
    this.applyClientVariantColumns(this.report)

    this.activeTabKey = this.report.key
    this.getState(this.report)

    this.settingsService.getReportTime().subscribe((data) => {
      const list = this.config.getReportList()
      const currentReport = list.find((l) => l.key === this.key)
      const matched = data.data.find((r) => r.reportName === currentReport?.reportingTime)
      this.reportTime = matched?.reportTime || 'CalendarDay'
    })
  }

  /**
   * Apply client-specific column variants to a report and its sub-reports
   */
  private applyClientVariantColumns(report: IReportConfigs) {
    if (!report) return

    // Apply to main report
    report.columns = getReportColumns(report.key, this.clientType)

    // Apply to sub-reports if they exist
    if (report.sub && report.sub.length > 0) {
      report.sub.forEach((sub) => {
        sub.columns = getReportColumns(sub.key, this.clientType)
      })
    }
  }

  getState(report: IReportConfigs) {
    const key = report.key
    if (!this.tabStates[key]) {
      this.tabStates[key] = {
        dateRange: [],
        dateSingle: null,
        dateTime: null,
        keyword: '',
        status: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        sortColumn: '',
        sortType: 'DESC',
        loading: false,
      }
    }
    return this.tabStates[key]
  }

  getDateParams(report: IReportConfigs, state: IReportState) {
    let start: Date | null = null
    let end: Date | null = null
    let single: Date | null = null

    switch (report.dateType) {
      case 'range':
        if (state.dateRange?.length === 2) {
          ;[start, end] = state.dateRange
        }
        break

      case 'single':
        if (state.dateSingle) {
          single = state.dateSingle
        }
        break

      case 'datetime':
        if (state.dateTime) {
          start = end = state.dateTime
        }
        break
    }

    return {
      startdate: start ? this.formatDate(start) : '',
      enddate: end ? this.formatDate(end) : '',
      date: single ? this.formatDate(single) : '',
    }
  }

  onTabChange(report: IReportConfigs) {
    this.activeTabKey = report ? report.key : this.report.key
    this.getState(report || this.report)
  }

  disabledFutureDate = (current: Date): boolean => {
    return current && current > new Date()
  }

  resetSearch(report?: IReportConfigs) {
    const key = report?.key || this.activeTabKey || this.report.key
    this.tabStates[key] = {
      dateRange: [],
      dateSingle: null,
      dateTime: null,
      keyword: '',
      status: '',
      page: 1,
      limit: 10,
      total: 0,
      response: { data: [], total: 0 },
      sortColumn: '',
      sortType: 'DESC',
      loading: false,
    }
  }

  async reportSearch(report?: IReportConfigs) {
    const state = this.getState(report)
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout)
    }
    this.searchTimeout = setTimeout(async () => {
      if (state.loading) {
        return
      }
      const { startdate, enddate, date } = this.getDateParams(report, state)
      const hasDateParams = report.dateType === 'single' ? date : startdate && enddate
      if (!hasDateParams) {
        return
      }

      const response = await this.getReportData(report)
      let data = response?.data ?? []

      // Extract grand total if present
      data = this.extractGrandTotal(data, state)

      let transformed: IReportResponse

      if (report.key === '15') {
        const flatData = this.transformSummaryData(data)
        transformed = {
          ...response,
          data: flatData,
          total: response.total,
        }
      } else {
        transformed = this.transformResponseWithReport(
          {
            ...response,
            data,
            total: response.total,
          },
          report,
        )
      }

      state.response = transformed
      state.total = transformed.total

      // Calculate CMS_WITHDRAWAL and CMS_DEPOSIT totals for audit trail reports
      if (report.key === '23' && data.length > 0) {
        this.calculateCMSTransactionTotals(data, state)
      }
    }, this.debounceTime)
  }

  async getReportData(report: IReportConfigs) {
    const state = this.getState(report)
    try {
      const { startdate, enddate, date } = this.getDateParams(report, state)

      // Determine filter based on report type
      let filter = ''
      let value = ''

      if (report.key === '33' && state.status) {
        filter = 'status'
        value = state.status
      } else if (state.keyword) {
        filter = 'keyword'
        value = state.keyword
      }
      return (await firstValueFrom(
        this.reports.apiCall(report.api, {
          limit: state.limit,
          page: state.page,
          filter,
          value,
          startdate,
          enddate,
          date,
          sortColumn: state.sortColumn || '',
          sortType: state.sortType || 'DESC',
          programId: this.programId,
        }),
      )) as IReportResponse
    } catch (err) {
      console.error(`Error loading data for report ${report.key}`, err)
      return { data: [], total: 0 } as IReportResponse
    }
  }

  /** Pagination handlers */
  onPageIndexChange(page: number, report?: IReportConfigs) {
    const state = this.getState(report)
    state.page = page
    this.reportSearch(report)
  }

  onPageSizeChange(limit: number, report?: IReportConfigs) {
    const state = this.getState(report)
    state.limit = limit
    state.page = 1
    this.reportSearch(report)
  }

  onQueryParamsChange(params: NzTableQueryParams, report: IReportConfigs): void {
    const state = this.getState(report)
    const { pageSize, pageIndex, sort } = params
    const currentSort = sort.find((item) => item.value !== null)

    if (currentSort) {
      state.sortColumn = currentSort.key
      state.sortType = currentSort.value === 'ascend' ? 'ASC' : 'DESC'
    }

    state.limit = pageSize
    state.page = pageIndex

    const hasExistingData = Array.isArray(state.response?.data) && state.response.data.length > 0
    if (hasExistingData) {
      this.reportSearch(report)
    }
  }

  onSortOrderChange(order: string | null, key: string, report: IReportConfigs) {
    const state = this.getState(report)
    state.sortColumn = order ? key : ''
    state.sortType = order === 'ascend' ? 'ASC' : 'DESC'
  }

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
          if (!isNaN(num)) {
            transformed[key] = this.formatCurrency(num)
          }
        }
      })

      return transformed
    })

    return response
  }

  transformResponseWithReport(response: IReportResponse, report: IReportConfigs): IReportResponse {
    if (report.key !== '8') {
      // TODO: transformResponse is very unreliable its inferring based on keywords on field name, for now lets exclude System Alteration Report from this logic since this report should display everything as is to show the change that occured.
      response = this.transformResponse(response)
    }

    // For report 34 (VoucherLiabilityReport), replace propertyName with property.name
    if (report.key === '34') {
      response.data = response.data.map((row) => ({
        ...row,
        propertyName: this.property.name,
      }))
      this.computeStatistics(response.data)
    }

    return response
  }

  computeStatistics(data: any[]): void {
    if (!Array.isArray(data)) {
      return
    }

    let successTotal = 0
    let failedTotal = 0

    data.forEach((row) => {
      const status = row.status?.toLowerCase() || ''
      const amount = parseFloat(String(row.amount || 0).replace(/[$,]/g, ''))

      if (!isNaN(amount)) {
        if (status === 'available' || status === 'redeemed') {
          successTotal += amount
        } else if (status === 'expired' || status === 'cancelled') {
          failedTotal += amount
        }
      }
    })

    this.statistics = {
      success: successTotal,
      successPercent: 0,
      failed: failedTotal,
      failedPercent: 0,
    }
  }

  // Player Activity tab 2
  transformSummaryData(data: any): any[] {
    if (!data?.length) return []

    const item = data[0]
    const mapping: Record<string, string> = {
      totalDeposits: 'Total Deposit from Funding Source',
      totalWithdrawals: 'Total Withdrawals to Gaming Activity',
      totalCashIn: 'Total Deposit from Gaming Activity',
      totalCashOut: 'Total Withdrawals to Funding Source',
      totalAdjustments: 'Total Adjustments',
      // Cashier Summary Overall
      totalDebit: 'Total Debit',
      totalCredit: 'Total Credit',
      transactionTotal: 'Total Transaction',
    }

    const rows = Object.keys(mapping)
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

    return rows
  }

  isDateKey(key: string): boolean {
    return /((date|time)|stamp)/i.test(key)
  }

  // TODO: its clearly not the right abstraction
  // but lets just patch it for now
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

  formatCurrency(value: number): string {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    })
  }

  formatDate(date: Date): string {
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    const dd = String(date.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  getReportConfig(key: string) {
    return reportConfig.find((_config) => _config.key == key)
  }

  reportAccess(code: string): boolean {
    return this.permission.hasAccessToMenu(code, 'R')
  }

  /**
   * Extract and format grand total from response data
   * Returns the processed data array without the total row, and sets state.grandTotal
   */
  private extractGrandTotal(data: any[], state: IReportState): any[] {
    state.grandTotal = null

    if (!Array.isArray(data) || data.length === 0) {
      return data
    }

    const lastRow = data[data.length - 1]
    const hasTotalRow = Object.keys(lastRow).some((k) =>
      /(grandtotal_|total_|prevtotal_|adjustedtotal_|finaltotal_)/i.test(k),
    )

    if (!hasTotalRow) {
      return data
    }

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

      if (this.isPercentKey?.(k)) {
        formattedTotals[k] = num.toLocaleString(undefined, { minimumFractionDigits: 2 }) + '%'
      } else if (this.isAmountKey(k)) {
        formattedTotals[k] = this.formatCurrency
          ? this.formatCurrency(num)
          : num.toLocaleString(undefined, { minimumFractionDigits: 2 })
      } else {
        formattedTotals[k] = v
      }
    }

    const mainData = data.slice(0, -1)
    if (mainData.length > 0) {
      state.grandTotal = formattedTotals
    }

    return mainData
  }

  parseNumericValue(value: any): number {
    if (typeof value === 'number') {
      return value
    }
    if (typeof value === 'string') {
      const cleanValue = value.replace(/[$,]/g, '')
      const parsed = parseFloat(cleanValue)
      return isNaN(parsed) ? 0 : parsed
    }
    return 0
  }

  calculateCMSTransactionTotals(data: any[], state: IReportState) {
    if (!data || data.length === 0) {
      if (!state.cmsTransactionTotals) {
        state.cmsTransactionTotals = {}
      }
      state.cmsTransactionTotals.prevTransactionValue = 0
      state.cmsTransactionTotals.adjustedTransactionValue = 0
      state.cmsTransactionTotals.finalTransactionValue = 0
      return
    }

    let withdrawalPrev = 0
    let withdrawalAdjusted = 0
    let withdrawalFinal = 0
    let depositPrev = 0
    let depositAdjusted = 0
    let depositFinal = 0

    data.forEach((item) => {
      const isSuccessful =
        item.transactionStatus && item.transactionStatus.toLowerCase() === 'successful'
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

    if (!state.cmsTransactionTotals) {
      state.cmsTransactionTotals = {}
    }

    // Store withdrawal totals - will be displayed in first row
    state.cmsWithdrawalTotals = {
      prevTransactionValue: this.formatCurrency
        ? this.formatCurrency(withdrawalPrev)
        : withdrawalPrev.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      adjustedTransactionValue: this.formatCurrency
        ? this.formatCurrency(withdrawalAdjusted)
        : withdrawalAdjusted.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      finalTransactionValue: this.formatCurrency
        ? this.formatCurrency(withdrawalFinal)
        : withdrawalFinal.toLocaleString(undefined, { minimumFractionDigits: 2 }),
    }

    // Store deposit totals - will be displayed in second row
    state.cmsDepositTotals = {
      prevTransactionValue: this.formatCurrency
        ? this.formatCurrency(depositPrev)
        : depositPrev.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      adjustedTransactionValue: this.formatCurrency
        ? this.formatCurrency(depositAdjusted)
        : depositAdjusted.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      finalTransactionValue: this.formatCurrency
        ? this.formatCurrency(depositFinal)
        : depositFinal.toLocaleString(undefined, { minimumFractionDigits: 2 }),
    }
  }

  async exportReport(pdf?: boolean) {
    const activeSub = this.report?.sub?.find((sub) => sub.key === this.activeTabKey)
    const reportToExport = activeSub || this.report
    const title = this.report.name.replace(
      'Report',
      activeSub ? `${activeSub?.name} Report` : 'Report',
    )

    const state = this.getState(reportToExport)
    if (!reportToExport?.api) {
      return
    }

    const { startdate, enddate, date } = this.getDateParams(reportToExport, state)
    const hasDateParams = reportToExport.dateType === 'single' ? date : startdate && enddate
    if (!hasDateParams) {
      return
    }

    try {
      this.downloading = true

      const dateParams = this.getDateParams(reportToExport, state)
      const response = (await firstValueFrom(
        this.reports.apiCall(reportToExport.api, {
          limit: state.total,
          page: 1,
          filter: state.keyword ? 'keyword' : '',
          value: state.keyword || '',
          startdate: dateParams.startdate,
          enddate: dateParams.enddate,
          date: dateParams.date,
          sortColumn: state.sortColumn || '',
          sortType: state.sortType || 'DESC',
          programId: this.programId,
        }),
      )) as IReportResponse

      let data = response?.data || []
      if (!data.length) {
        console.warn('No data found for export.')
        this.downloading = false
        return
      }

      // Create a separate export state to track export totals without affecting display
      const exportState = {
        ...state,
        grandTotal: null,
        cmsWithdrawalTotals: null,
        cmsDepositTotals: null,
      }

      // Calculate CMS totals for audit trail reports before any transformations
      if (reportToExport.key === '23' && data.length > 0) {
        this.calculateCMSTransactionTotals(data, exportState)
      }

      // Extract grand total if present
      data = this.extractGrandTotal(data, exportState)

      if (reportToExport.key === '15') {
        data = this.transformSummaryData(data)
      } else {
        data = this.transformResponseWithReport({ ...response, data }, reportToExport).data
      }

      const columns = reportToExport.columns

      this.printReportId = reportToExport.key
      this.printHasGrandTotal = reportToExport.grandTotal
      this.printReportFields = columns.map((c) => ({ title: c.header, dataIndex: c.data }))

      this.printCSV(reportToExport, title, data, exportState, {
        version: this.config.getProgramVersion(),
        pdf,
      })
    } catch (error) {
      console.error('Error exporting report:', error)
    } finally {
      this.downloading = false
    }
  }

  async printCSV(
    report: IReportConfigs,
    title: string,
    data: any[],
    state: any,
    options?: {
      version?: string
      pdf?: boolean
    },
  ) {
    this.permission.loginSettings()
    const { version = '--', pdf = false } = options || {}

    if (!data || data.length === 0) {
      console.warn('No data to export.')
      return
    }

    const columns = getReportColumns(report.key, this.clientType)
    if (!columns || columns.length === 0) {
      console.warn(`No column configuration found for report key ${report.key}`)
      return
    }

    const { startdate, enddate } = this.getDateParams(report, state)
    let { start, end } = this.reportDate.cutOffDate(startdate, enddate, this.reportTime)

    const dateFormat = 'MMMM DD YYYY HH:mm:ss'
    const formatDate = (d?: string) => {
      if (!d) return ''
      const m = moment(d)
      const formatted = m.format(dateFormat)
      return formatted
    }

    const now = formatDate(moment().toISOString())
    start = formatDate(start)
    end = formatDate(end)

    this.printReportTitle = title
    this.printReportData = data
    this.printGrandTotal = state.grandTotal || {}
    this.printCMSWithdrawalTotals = state.cmsWithdrawalTotals || {}
    this.printCMSDepositTotals = state.cmsDepositTotals || {}
    this.printReportTotal = state.response?.total || 0
    this.printTotalArray = []
    this.printDateHeader = ''
    this.printPeriod = start && end ? `${start} to ${end}` : start || ''
    this.printDocGen = now
    this.printVersion = this.config.getProgramVersion()

    if (!pdf) {
      const headerSection: string[] = []
      headerSection.push(`Version Number: ${version}`)
      headerSection.push(
        start && end
          ? `Date/Time Period: ${start} to ${end}`
          : start
            ? `Date/Time Period: ${start}`
            : '',
      )
      headerSection.push(`Document Generated: ${now}`)
      headerSection.push('')
      headerSection.push(`"${title}"`)
      headerSection.push('')

      const headers = columns.map((col) => col.header)
      const keys = columns.map((col) => col.data)
      headerSection.push(headers.map((h) => `"${h}"`).join(','))

      const rows = data.map((row) =>
        keys
          .map((k) => {
            const val = row[k]
            return val == null ? '' : `"${String(val).replace(/"/g, '""')}"`
          })
          .join(','),
      )

      if (state?.grandTotal && Object.keys(state.grandTotal).length > 0) {
        const totalRow = keys.map((k) => {
          const val = state.grandTotal[k]
          return val !== undefined ? `"${String(val).replace(/"/g, '""')}"` : ''
        })

        const firstValueIndex = totalRow.findIndex((v) => v !== '')
        const emptyCells = Array(Math.max(firstValueIndex - 1, 0))
          .fill('""')
          .join(',')

        if (report.key === '21') {
          const totalAmountRow = [
            emptyCells,
            `"Failed Transaction Total Amount"`,
            totalRow.slice(firstValueIndex).join(','),
          ]
            .filter(Boolean)
            .join(',')

          const totalCountRow = [emptyCells, `"Failed Transaction Count"`, data.length]
            .filter(Boolean)
            .join(',')

          rows.push('')
          rows.push(totalAmountRow)
          rows.push(totalCountRow)
        } else {
          const grandTotalLine = [
            emptyCells,
            `"Grand Total"`,
            totalRow.slice(firstValueIndex).join(','),
          ]
            .filter(Boolean)
            .join(',')

          rows.push(grandTotalLine)

          // Add CMS transaction totals for audit trail reports
          if (report.key === '23') {
            if (state?.cmsDepositTotals && Object.keys(state.cmsDepositTotals).length > 0) {
              const cmsDepositRow = keys.map((k) => {
                const val = state.cmsDepositTotals[k]
                return val !== undefined ? `"${String(val).replace(/"/g, '""')}"` : ''
              })

              const cmsDepositLine = [
                emptyCells,
                `"Successful CMS_Deposits"`,
                cmsDepositRow.slice(firstValueIndex).join(','),
              ]
                .filter(Boolean)
                .join(',')

              rows.push(cmsDepositLine)
            }

            if (state?.cmsWithdrawalTotals && Object.keys(state.cmsWithdrawalTotals).length > 0) {
              const cmsWithdrawalRow = keys.map((k) => {
                const val = state.cmsWithdrawalTotals[k]
                return val !== undefined ? `"${String(val).replace(/"/g, '""')}"` : ''
              })

              const cmsWithdrawalLine = [
                emptyCells,
                `"Successful CMS_Withdrawals"`,
                cmsWithdrawalRow.slice(firstValueIndex).join(','),
              ]
                .filter(Boolean)
                .join(',')

              rows.push(cmsWithdrawalLine)
            }
          }
        }
      }

      const csvContent = [...headerSection, ...rows].join('\r\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const fileName = `${title} ${version}.csv`
      link.download = fileName
      link.href = url
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    if (pdf) {
      setTimeout(() => {
        const style = document.createElement('style')
        style.innerHTML = `
          @media print {
            @page { size: landscape; margin: 0.2in 0.5in 0.5in 0.5in; }
          }
        `
        document.head.appendChild(style)
        this.printService.print({
          printSectionId: 'reportpdf',
          printTitle: this.printReportTitle + ' ' + this.printVersion,
          useExistingCss: true,
        })
      }, 500)
    }
  }
  countGrandTotalCols(grandTotal: any, columns: any[]): number {
    const firstValueIndex = columns.findIndex((col, i) => i > 0 && grandTotal[col.data])
    return firstValueIndex > 0 ? firstValueIndex : columns.length - 1
  }

  getReportsUrl(): string {
    const category = this.inferCategoryFromUrl()
    return `/${category}/reports`
  }

  private inferCategoryFromUrl(): string {
    const url = this.router.url
    const urlSegments = url.split('/')
    const segment = urlSegments.find(
      (s) => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }
}

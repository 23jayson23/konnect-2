import { TestBed } from '@angular/core/testing'
import { ReportDataTransformService } from './report-data-transform.service'
import { IReportState, REPORT_KEY } from './reports-config'

describe('ReportDataTransformService', () => {
  let service: ReportDataTransformService

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReportDataTransformService],
    })
    service = TestBed.inject(ReportDataTransformService)
  })

  it('should be created', () => {
    expect(service).toBeTruthy()
  })

  // ── Key-type detectors ──────────────────────────────────────────────

  describe('isDateKey', () => {
    it('should return true for keys containing "date"', () => {
      expect(service.isDateKey('transactionDate')).toBeTrue()
      expect(service.isDateKey('startDate')).toBeTrue()
    })

    it('should return true for keys containing "time"', () => {
      expect(service.isDateKey('logTimeStamp')).toBeTrue()
      expect(service.isDateKey('createdTime')).toBeTrue()
    })

    it('should return false for non-date keys', () => {
      expect(service.isDateKey('amount')).toBeFalse()
      expect(service.isDateKey('username')).toBeFalse()
    })
  })

  describe('isAmountKey', () => {
    it('should return true for amount-related keys', () => {
      expect(service.isAmountKey('totalAmount')).toBeTrue()
      expect(service.isAmountKey('creditBalance')).toBeTrue()
      expect(service.isAmountKey('debitAmount')).toBeTrue()
      expect(service.isAmountKey('cashDeposit')).toBeTrue()
      expect(service.isAmountKey('withdrawal')).toBeTrue()
      expect(service.isAmountKey('adjustment')).toBeTrue()
      expect(service.isAmountKey('variance')).toBeTrue()
      expect(service.isAmountKey('wat_in_device')).toBeTrue()
      expect(service.isAmountKey('transactionValue')).toBeTrue()
    })

    it('should return false for percent keys', () => {
      expect(service.isAmountKey('variancePctg')).toBeFalse()
      expect(service.isAmountKey('totalPercent')).toBeFalse()
    })

    it('should return false for date keys', () => {
      expect(service.isAmountKey('transactionDate')).toBeFalse()
    })

    it('should return false for unrelated keys', () => {
      expect(service.isAmountKey('username')).toBeFalse()
      expect(service.isAmountKey('status')).toBeFalse()
    })
  })

  describe('isPercentKey', () => {
    it('should return true for percent-related keys', () => {
      expect(service.isPercentKey('variancePctg')).toBeTrue()
      expect(service.isPercentKey('totalPercent')).toBeTrue()
      expect(service.isPercentKey('successPct')).toBeTrue()
    })

    it('should return false for non-percent keys', () => {
      expect(service.isPercentKey('amount')).toBeFalse()
      expect(service.isPercentKey('name')).toBeFalse()
    })
  })

  // ── Formatters ──────────────────────────────────────────────────────

  describe('formatCurrency', () => {
    it('should format positive numbers as USD currency', () => {
      const result = service.formatCurrency(1234.56)
      expect(result).toContain('1,234.56')
      expect(result).toContain('$')
    })

    it('should format zero', () => {
      const result = service.formatCurrency(0)
      expect(result).toContain('0.00')
    })

    it('should format negative numbers', () => {
      const result = service.formatCurrency(-500)
      expect(result).toContain('500.00')
    })
  })

  describe('formatValue', () => {
    it('should return "No data found." for null', () => {
      expect(service.formatValue(null)).toBe('No data found.')
    })

    it('should return "No data found." for undefined', () => {
      expect(service.formatValue(undefined)).toBe('No data found.')
    })

    it('should return "No data found." for the literal string "No data found."', () => {
      expect(service.formatValue('No data found.')).toBe('No data found.')
    })

    it('should format positive numbers with dollar sign', () => {
      const result = service.formatValue(1234.56)
      expect(result).toContain('$')
      expect(result).toContain('1,234.56')
    })

    it('should format negative numbers with minus and dollar sign', () => {
      const result = service.formatValue(-500.5)
      expect(result).toContain('-$')
      expect(result).toContain('500.50')
    })

    it('should return string values as-is', () => {
      expect(service.formatValue('hello')).toBe('hello')
    })
  })

  describe('formatDate', () => {
    it('should format a date as yyyy-MM-dd', () => {
      const date = new Date(2024, 5, 15) // June 15, 2024
      expect(service.formatDate(date)).toBe('2024-06-15')
    })

    it('should pad single digit months and days', () => {
      const date = new Date(2024, 0, 5) // Jan 5, 2024
      expect(service.formatDate(date)).toBe('2024-01-05')
    })
  })

  describe('parseNumericValue', () => {
    it('should return numbers as-is', () => {
      expect(service.parseNumericValue(42)).toBe(42)
    })

    it('should parse numeric strings', () => {
      expect(service.parseNumericValue('123.45')).toBe(123.45)
    })

    it('should strip dollar signs and commas', () => {
      expect(service.parseNumericValue('$1,234.56')).toBe(1234.56)
    })

    it('should return 0 for non-numeric strings', () => {
      expect(service.parseNumericValue('abc')).toBe(0)
    })

    it('should return 0 for other types', () => {
      expect(service.parseNumericValue(null)).toBe(0)
      expect(service.parseNumericValue(undefined)).toBe(0)
    })
  })

  // ── Row-level transformation ────────────────────────────────────────

  describe('transformResponse', () => {
    it('should return the response unchanged if data is null', () => {
      const response = { data: null as any, total: 0 }
      expect(service.transformResponse(response)).toBe(response)
    })

    it('should format amount keys as currency', () => {
      const response = {
        data: [{ totalAmount: '1234.56', name: 'Test' }],
        total: 1,
      }
      const result = service.transformResponse(response)
      expect(result.data[0].totalAmount).toContain('$')
      expect(result.data[0].name).toBe('Test')
    })

    it('should format percent keys with % suffix', () => {
      const response = {
        data: [{ variancePctg: '12.5' }],
        total: 1,
      }
      const result = service.transformResponse(response)
      expect(result.data[0].variancePctg).toContain('%')
    })

    it('should convert null values to empty string', () => {
      const response = {
        data: [{ someField: null }],
        total: 1,
      }
      const result = service.transformResponse(response)
      expect(result.data[0].someField).toBe('')
    })
  })

  describe('transformResponseWithReport', () => {
    it('should not transform System Alteration report data', () => {
      const report: any = { key: REPORT_KEY.SYSTEM_ALTERATION }
      const response = {
        data: [{ totalAmount: '1234.56' }],
        total: 1,
      }
      const result = service.transformResponseWithReport(response, report, 'Test Property')
      // Should NOT be formatted as currency since System Alteration skips transform
      expect(result.data[0].totalAmount).toBe('1234.56')
    })

    it('should inject propertyName for Voucher Liability report', () => {
      const report: any = { key: REPORT_KEY.VOUCHER_LIABILITY }
      const response = {
        data: [{ status: 'available', amount: 100 }],
        total: 1,
      }
      const result = service.transformResponseWithReport(response, report, 'My Casino')
      expect(result.data[0].propertyName).toBe('My Casino')
    })
  })

  // ── Summary pivot ──────────────────────────────────────────────────

  describe('transformSummaryData', () => {
    it('should return empty array for empty data', () => {
      expect(service.transformSummaryData([])).toEqual([])
    })

    it('should return empty array for null data', () => {
      expect(service.transformSummaryData(null)).toEqual([])
    })

    it('should pivot summary data into rows', () => {
      const data = [
        {
          totalDeposits: {
            CURRENT_DAY_TOTAL: 100,
            MONTH_TO_DATE_TOTALS: 200,
            YEAR_TO_DATE_TOTALS: 300,
            PREVIOUS_YEAR_TOTALS: 400,
          },
          totalWithdrawals: {
            CURRENT_DAY_TOTAL: 50,
            MONTH_TO_DATE_TOTALS: 60,
            YEAR_TO_DATE_TOTALS: 70,
            PREVIOUS_YEAR_TOTALS: 80,
          },
        },
      ]
      const result = service.transformSummaryData(data)
      expect(result.length).toBe(2)
      expect(result[0].CATEGORY).toBe('Total Deposit from Funding Source')
      expect(result[1].CATEGORY).toBe('Total Withdrawals to Gaming Activity')
    })

    it('should skip keys with falsy values', () => {
      const data = [
        {
          totalDeposits: {
            CURRENT_DAY_TOTAL: 100,
            MONTH_TO_DATE_TOTALS: 200,
            YEAR_TO_DATE_TOTALS: 300,
            PREVIOUS_YEAR_TOTALS: 400,
          },
          totalWithdrawals: null,
        },
      ]
      const result = service.transformSummaryData(data)
      expect(result.length).toBe(1)
    })
  })

  // ── Grand-total extraction ──────────────────────────────────────────

  describe('extractGrandTotal', () => {
    it('should return data unchanged when no total row exists', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const data = [
        { name: 'Row 1', amount: 100 },
        { name: 'Row 2', amount: 200 },
      ]
      const result = service.extractGrandTotal(data, state)
      expect(result.length).toBe(2)
      expect(state.grandTotal).toBeNull()
    })

    it('should return empty array for empty input', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const result = service.extractGrandTotal([], state)
      expect(result).toEqual([])
    })

    it('should extract grand total from last row when total keys exist', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const data = [{ name: 'Row 1', amount: '100' }, { grandtotal_amount: '300' }]
      const result = service.extractGrandTotal(data, state)
      expect(result.length).toBe(1)
      expect(state.grandTotal).toBeTruthy()
    })
  })

  // ── Voucher Liability statistics ────────────────────────────────────

  describe('computeStatistics', () => {
    it('should return zeros for empty array', () => {
      const result = service.computeStatistics([])
      expect(result.success).toBe(0)
      expect(result.failed).toBe(0)
    })

    it('should return zeros for non-array input', () => {
      const result = service.computeStatistics(null as any)
      expect(result.success).toBe(0)
      expect(result.failed).toBe(0)
    })

    it('should sum available and redeemed as success', () => {
      const data = [
        { status: 'available', amount: '100' },
        { status: 'redeemed', amount: '200' },
      ]
      const result = service.computeStatistics(data)
      expect(result.success).toBe(300)
    })

    it('should sum expired and cancelled as failed', () => {
      const data = [
        { status: 'expired', amount: '50' },
        { status: 'cancelled', amount: '75' },
      ]
      const result = service.computeStatistics(data)
      expect(result.failed).toBe(125)
    })

    it('should handle mixed statuses', () => {
      const data = [
        { status: 'Available', amount: '$100.00' },
        { status: 'Expired', amount: '$50.00' },
        { status: 'Redeemed', amount: '$200.00' },
        { status: 'Cancelled', amount: '$25.00' },
      ]
      const result = service.computeStatistics(data)
      expect(result.success).toBe(300)
      expect(result.failed).toBe(75)
    })
  })

  // ── CMS transaction totals ──────────────────────────────────────────

  describe('calculateCMSTransactionTotals', () => {
    it('should initialize zero totals for empty data', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      service.calculateCMSTransactionTotals([], state)
      expect(state.cmsTransactionTotals).toBeTruthy()
      expect(state.cmsTransactionTotals!.prevTransactionValue).toBe(0)
    })

    it('should sum CMS_WITHDRAWAL transactions', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const data = [
        {
          transactionStatus: 'Successful',
          transactionType: 'CMS_WITHDRAWAL',
          prevTransactionValue: 100,
          adjustedTransactionValue: 110,
          finalTransactionValue: 120,
        },
        {
          transactionStatus: 'Successful',
          transactionType: 'CMS_WITHDRAWAL',
          prevTransactionValue: 200,
          adjustedTransactionValue: 210,
          finalTransactionValue: 220,
        },
      ]
      service.calculateCMSTransactionTotals(data, state)
      expect(state.cmsWithdrawalTotals).toBeTruthy()
      // Should contain formatted currency
      expect(state.cmsWithdrawalTotals!.prevTransactionValue).toContain('$')
    })

    it('should sum CMS_DEPOSIT transactions', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const data = [
        {
          transactionStatus: 'Successful',
          transactionType: 'CMS_DEPOSIT',
          prevTransactionValue: 50,
          adjustedTransactionValue: 55,
          finalTransactionValue: 60,
        },
      ]
      service.calculateCMSTransactionTotals(data, state)
      expect(state.cmsDepositTotals).toBeTruthy()
      expect(state.cmsDepositTotals!.prevTransactionValue).toContain('$')
    })

    it('should ignore non-successful transactions', () => {
      const state: IReportState = {
        keyword: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        loading: false,
      }
      const data = [
        {
          transactionStatus: 'Failed',
          transactionType: 'CMS_WITHDRAWAL',
          prevTransactionValue: 999,
          adjustedTransactionValue: 999,
          finalTransactionValue: 999,
        },
      ]
      service.calculateCMSTransactionTotals(data, state)
      expect(state.cmsWithdrawalTotals!.prevTransactionValue).toContain('$0.00')
    })
  })
})

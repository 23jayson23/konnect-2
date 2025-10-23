import { IReportColumns, reportColumns } from './reports-columns'

export interface IReportConfigs {
  name: string
  key: string
  code: string
  api: string
  grandTotal: boolean
  pdf: boolean
  columns: IReportColumns[]
  sub: IReportConfigs[]
  dateType: 'range' | 'single' | 'datetime'
}

export interface IReportState {
  dateRange?: [Date, Date] | []
  dateSingle?: Date | null
  dateTime?: Date | null
  keyword: string
  page: number
  limit: number
  total: number
  response: IReportResponse
  sortColumn?: string
  sortType?: 'ASC' | 'DESC'
  grandTotal?: Record<string, string> | null
  loading: boolean
}

export interface IReportResponse {
  data: any[]
  total: number
  [key: string]: any
}

export interface IReportSort {
  key: string
  value: string
}

export const customMap = (totalKeys: string[], sampleKeys: string[]): Record<string, string> => {
  const normalize = (s: string) =>
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')

  const lowerTotalKeys = totalKeys.map(normalize)
  const lowerSampleKeys = sampleKeys.map(normalize)

  const patterns: { test: RegExp; map: Record<string, string> }[] = [
    {
      test: /wat(in|out)/,
      map: (() => {
        const hasOut = lowerSampleKeys.some(k => k.includes('watout'))
        return {
          totalwatinoutdevice: hasOut ? 'wat_out_device' : 'wat_in_device',
          totalwatinoutsystem: hasOut ? 'wat_out_system' : 'wat_in_system',
          totalvariance: 'variance',
          totalvariancepctg: 'variancePctg',
        }
      })(),
    },
    {
      test: /(prevtotal|adjustedtotal|finaltotal)/,
      map: {
        prevtotalamount: 'prevTransactionValue',
        adjustedtotalamount: 'adjustedTransactionValue',
        finaltotalamount: 'finalTransactionValue',
      },
    },
  ]

  for (const p of patterns) {
    if (lowerTotalKeys.some(k => p.test.test(k))) {
      return p.map
    }
  }

  return {}
}

const baseReports = [
  {
    name: 'Wagering Balance Summary Report (Overall)',
    key: '1',
    code: 'wbs_overall',
    api: 'InternalReport/WageringBalanceSummaryOverall',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Wagering Balance Detailed Report (Per Account)',
    key: '2',
    code: 'wdr',
    api: 'InternalReport/WageringDetailedReportPerAccount',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Wagering Balance Summary Report (Per Account)',
    key: '3',
    code: 'wbs_account',
    api: 'InternalReport/WageringBalanceSummaryPerAccount',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Patron / Player Account Summary Report',
    key: '4',
    code: 'pas',
    api: 'InternalReport/PlayerAccountSummary',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Patron / Player Account Detailed Report',
    key: '5',
    code: 'pad',
    api: 'InternalReport/PlayerAccountDetails',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Liability Report (Old report)',
    key: '6',
    code: 'liability_old',
    api: 'InternalReport/LiabilityReports',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Cashier Detail Reports',
    key: '7',
    code: 'csd',
    api: 'InternalReport/CashierDetailedReports',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'System Alteration Report/Log',
    key: '8',
    code: 'sa',
    api: 'InternalReport/SystemAlterationLog',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Wagering Account Transfer Detail Report (Gaming Area)',
    key: '9',
    code: 'watd_gaming',
    api: 'InternalReport/WatDetailReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Wagering Account Transfer Summary Report (Gaming Area)',
    key: '10',
    code: 'wats_gaming',
    api: 'InternalReport/WatSummaryReportByGamingArea',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Wagering Account Transfer Summary Report (Overall)',
    key: '11',
    code: 'wats_overall',
    api: 'InternalReport/WatSummaryReportOverall',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'User Access Logs',
    key: '12',
    code: 'ua',
    api: 'InternalReport/UserAccessLogs',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Exception Report/Log',
    key: '13',
    code: 'er',
    api: 'InternalReport/DataAlterationLog',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Player Activity Report',
    key: '14',
    code: 'player_activity',
    api: '',
    grandTotal: false,
    pdf: true,
    sub: [
      {
        name: 'Daily',
        key: '14',
        code: '',
        api: 'InternalReport/ActivityReports',
        grandTotal: true,
        pdf: true,
        sub: [],
        dateType: 'single' as const,
      },
      {
        name: 'Summary',
        key: '15',
        code: '',
        api: 'InternalReport/ActivitySummaryReports',
        grandTotal: false,
        pdf: true,
        sub: [],
        dateType: 'single' as const,
      },
      {
        name: 'Detailed',
        key: '16',
        code: '',
        api: 'InternalReport/DetailedPlayerActivityReports',
        grandTotal: true,
        pdf: true,
        sub: [],
        dateType: 'range' as const,
      },
      {
        name: 'Consolidated',
        key: '17',
        code: '',
        api: 'InternalReport/ConsolidatedPlayerActivityReports',
        grandTotal: true,
        pdf: true,
        sub: [],
        dateType: 'range' as const,
      },
    ],
    dateType: 'single' as const,
  },
  {
    name: 'Liability Report',
    key: '18',
    code: 'liability',
    api: '',
    grandTotal: false,
    pdf: true,
    sub: [
      {
        name: 'Detailed',
        key: '18',
        code: '',
        api: 'InternalReport/LiabilityReports',
        grandTotal: true,
        pdf: true,
        sub: [],
        dateType: 'range' as const,
      },
      {
        name: 'Summary',
        key: '15',
        code: '',
        api: 'InternalReport/LiabilitySummaryReports',
        grandTotal: false,
        pdf: true,
        sub: [],
        dateType: 'single' as const,
      },
    ],
    dateType: 'range' as const,
  },
  {
    name: 'WAT-In Recon Report',
    key: '19',
    code: 'wat_in_recon',
    api: 'InternalReport/WatInReconReport',
    grandTotal: true,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'WAT-Out Recon Report',
    key: '20',
    code: 'wat_out_recon',
    api: 'InternalReport/WatOutReconReport',
    grandTotal: true,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Failed Transactions Report',
    key: '21',
    code: 'failed_transactions',
    api: 'InternalReport/FailedTransactionReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'System Errors and Exception',
    key: '22',
    code: 'system_errors',
    api: 'InternalReport/SystemErrorAndExceptionReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Audit Trail Report',
    key: '23',
    code: 'ATR',
    api: 'InternalReport/AuditTrailReport',
    grandTotal: true,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Cashless Month End Recon Report',
    key: '24',
    code: 'CME',
    api: 'InternalReport/CashlessMonthEndReconReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'single' as const,
  },
  {
    name: 'Cashier Transaction Report',
    key: '25',
    code: 'CTR',
    api: 'InternalReport/CashierTransactionReports',
    grandTotal: true,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Cashier Summary Report',
    key: '26',
    code: 'CSR',
    api: '',
    grandTotal: false,
    pdf: true,
    sub: [
      {
        name: 'Summary',
        key: '26',
        code: '',
        api: 'InternalReport/CashierSummaryReports',
        grandTotal: false,
        pdf: true,
        sub: [],
        dateType: 'range' as const,
      },
      {
        name: 'Overall',
        key: '15',
        code: '',
        api: 'InternalReport/CashierSummaryReports',
        grandTotal: false,
        pdf: true,
        sub: [],
        dateType: 'single' as const,
      },
    ],
    dateType: 'range' as const,
  },
  {
    name: 'Limit Activity Report',
    key: '27',
    code: 'limit_activity',
    api: 'InternalReport/LimitActivityReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Player Status Change Report',
    key: '28',
    code: 'PCSR',
    api: 'InternalReport/PlayerStatusChangeReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Player Session Report',
    key: '29',
    code: 'psr',
    api: 'InternalReport/PatronInfoSessionReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Exceeded Daily Transfer Report',
    key: '30',
    code: 'exceeded_daily_transfer_report',
    api: 'InternalReport/ExceededDailyTransferReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'Cashier Adjustment Report',
    key: '31',
    code: 'CAR',
    api: 'InternalReport/CashierAdjustmentReport',
    grandTotal: true,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
  {
    name: 'KOD Customer Activity Report',
    key: '32',
    code: 'KODCAR',
    api: 'InternalReport/CustomerActivityReport',
    grandTotal: false,
    pdf: true,
    sub: [],
    dateType: 'range' as const,
  },
]

export const reportConfig: IReportConfigs[] = baseReports.map(r => ({
  ...r,
  columns: reportColumns[r.key] || [],
  sub: (r.sub || []).map(sub => ({
    ...sub,
    columns: reportColumns[sub.key] || [],
  })),
}))

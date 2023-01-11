import { getReportFeeActivity } from './../../../store/report/reducers'
import { Router, ActivatedRoute } from '@angular/router'
import { reportService } from 'src/app/services/report'
import { Permission } from 'src/app/services/permission/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { NzModalService } from 'ng-zorro-antd/modal'
import * as ReportActions from 'src/app/store/report/actions'
import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { CompassOutline } from '@ant-design/icons-angular/icons'
import { DatePipe, CurrencyPipe } from '@angular/common'
import session from 'store'
import { differenceInCalendarDays, parseJSON } from 'date-fns'
import { NzNotificationService } from 'ng-zorro-antd'
import { MiscFunctions } from 'src/app/misc'
import { ConfigService } from 'src/app/services/config.service'

@Component({
  selector: 'app-report-table',
  templateUrl: './report-table.component.html',
  styleUrls: ['./report-table.component.scss'],
})
export class ReportTableComponent implements OnInit {
  metadata
  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private modal: NzModalService,
    private store: Store<any>,
    public currencyPipe: CurrencyPipe,
    public permission: Permission,
    private report: reportService,
    private notification: NzNotificationService,
    public misc: MiscFunctions,
    public config: ConfigService,
  ) {
    this.metadata = this.config.getMetadataConfig()
  }
  hasPdf = true
  pageSize = 10
  pageTotal = 0
  pageIndex = 1
  pageOptions = []
  loading: boolean = false
  downloading: boolean = false
  agingDate: any = Date
  activeTab = 'report'
  dateRange: any = [Date, Date]
  feeData: any = []
  mtSummaryData: any = []
  underwritingData: any = []
  limitAdjustmentData: any = []
  patronCwaDetailsData: any = []

  filtered_wageringBalanceSummaryOverall: any = []
  filtered_wageringDetailedReport: any = []

  // to be removed
  filtered_limitAdjustment: any = []
  filtered_payments: any = []
  filtered_limitActivity: any = []
  filtered_playerFees: any = []
  filtered_scoringFees: any = []
  filtered_programFees: any = []
  filtered_CWAEnableDisable: any = []
  filtered_feeReport: any = []
  filtered_mtSummary: any = []
  filtered_underwriting: any = []
  filtered_cwaDetail: any = []
  filtered_cwaAdjustment: any = []
  filtered_patronCwaDetails: any = []
  filtered_progManagementFees: any = []
  filtered_activitySummary: any = []
  filtered_history: any = []
  filtered_patronLiability: any = []
  filtered_psr: any = []
  filtered_report_settlement: any = []

  filterBy: [] = []
  defFilterBy: any = []
  keyword: any = ''
  table: any = []
  filteredTable: any = []
  playerFilter: any
  tabSelected: any
  aging_data: any = []
  aging_overview: any = {
    TotalAmount: [],
    TotalCount: [],
    TotalAmountPercentage: [],
    TotalCountPercentage: [],
  }
  agingHeader = []
  agingHeader2 = []
  selectedCols = []
  agingBy: any = 'w'
  filtered_aging_data: any = []
  report_title: any = ''
  report_fields: any = []
  report_data: any = []
  report_total: any = []
  dateHeader: any = ''

  tot_arr = [
    // {
    //   code: 'CurrentDate',
    //   name: 'Current Day',
    // },
    // {
    //   code: 'MonthToDate',
    //   name: 'Month To Date',
    // },
    // {
    //   code: 'YearToDate',
    //   name: 'Year To Date',
    // },
    // {
    //   code: 'PrevYearToDate',
    //   name: 'Previous Year To Date',
    // },
    // {
    //   code: 'GrandTotal',
    //   name: 'Grand Total',
    // },
  ]

  paymentModal: boolean = false
  paymentModalCheck: boolean = false

  paymentForm: any = {
    amount: '0.00',
    method: '',
    employee: '',
    playerCardNumber: '',
    description: '',
    whole: '',
    decimal: '',
    pin: '',
    mpin: '',
    markerId: '',
    processed_by: '',
    date_process: '',
  }

  subTabs = [
    {
      name: 'Scoring Fees',
      key: '5',
      code: 'report_scoring_fee',
    },
    {
      name: 'Program Fees',
      key: '6',
      code: 'report_program_fee',
    },
  ]
  paymentsSubTabs = [
    {
      name: 'All',
      code: 'report_payment',
    },
    {
      name: 'Posted',
      code: 'report_payment_posted',
    },
    {
      name: 'Pending',
      code: 'report_payment_pending',
    },
    {
      name: 'Cancelled',
      code: 'report_payment_cancelled',
    },
    {
      name: 'Failed',
      code: 'report_payment_failed',
    },
  ]
  tabsWithPermissions = []
  subTabsWithPermissions = []
  dataNumbers = [
    'player_card_number',
    'playercardnumber',
    'credit',
    'debit',
    'totalLimit',
    'BaseAmount',
    'FeeAmount',
    'amountpaid',
    'amount',
    'PLAYER CARD',
  ]
  agingDetailsPDF = [
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER CARD NUMBER',
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST NAME',
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST NAME',
    },
    {
      title: 'Kind',
      dataIndex: 'TYPE',
    },
    {
      title: 'Gaming Date',
      dataIndex: 'GAMING DATE',
    },
    {
      title: 'Accounting Date',
      dataIndex: 'ACCOUNTING DATE',
    },
    {
      title: 'Age Bucket',
      dataIndex: 'AGE BUCKET',
    },
    {
      title: 'Amount',
      dataIndex: 'AMOUNT',
    },
    {
      title: 'Balance',
      dataIndex: 'OUTSTANDING BALANCE',
    },
  ]

  wageringBalanceSummaryOverall = [
    {
      title: 'Beginning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
    },
    {
      title: 'Credit',
      dataIndex: 'CREDIT',
      className: 'amount',
      sortFn: (a, b) => a.amount - b.amount,
      class: 'text-right',
    },
    {
      title: 'Debit',
      dataIndex: 'DEBIT',
      className: 'amount',
      sortFn: (a, b) => a.amount - b.amount,
      class: 'text-right',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.amount - b.amount,
      class: 'text-right',
    },
    {
      title: 'Source of Balance',
      dataIndex: 'SOURCE_OF_BALANCE',
      sortFn: (a, b) => a.kind.localeCompare(b.kind),
    },
    {
      title: 'Date Created',
      dataIndex: 'TRANSACTION_DATE',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
  ]
  wageringBalanceSummaryOverallData = []

  wageringDetailedReport = [
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST_NAME',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Beginnning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
      class: 'text-right',
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_TIMESTAMP',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_TIMESTAMP).getTime() - new Date(b.TRANSACTION_TIMESTAMP).getTime(),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'PAYMENT_METHOD',
      sortFn: (a, b) => a.PAYMENT_METHOD.localeCompare(b.PAYMENT_METHOD),
    },
    {
      title: 'Gaming Area',
      dataIndex: 'GAMING_AREA',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.GAMING_AREA),
    },
    {
      title: 'Initiated By',
      dataIndex: 'INITIATED_BY',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.INITIATED_BY),
    },
    {
      title: 'Total Credit',
      dataIndex: 'TOTAL_CREDIT',
      className: 'amount',
      sortFn: (a, b) => a.TOTAL_CREDIT - b.TOTAL_CREDIT,
      class: 'text-right',
    },
    {
      title: 'Total Debit',
      dataIndex: 'TOTAL_DEBIT',
      className: 'amount',
      sortFn: (a, b) => a.TOTAL_DEBIT - b.TOTAL_DEBIT,
      class: 'text-right',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.ENDING_BALANCE - b.ENDING_BALANCE,
      class: 'text-right',
    },
  ]
  wageringDetailedReportData = []

  reportSettlement = [
    {
      title: 'Customer Name',
      dataIndex: 'customername',
      sortFn: (a, b) => a.CustomerName.localeCompare(b.CustomerName),
    },
    {
      title: 'Transaction Amount',
      dataIndex: 'transactionamount',
      sortFn: (a, b) => a.TRANSACTION_AMOUNT.localeCompare(b.TRANSACTION_AMOUNT),
    },
    {
      title: 'Timestamp',
      dataIndex: 'transactiontimestamp',
      sortFn: (a, b) => a.TRANSACTION_TIMESTAMP.localeCompare(b.TRANSACTION_TIMESTAMP),
    },
    {
      title: 'Type',
      dataIndex: 'trantype',
      sortFn: (a, b) => a.TRAN_TYPE_DESCRIPTION_UI.localeCompare(b.TRAN_TYPE_DESCRIPTION_UI),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      sortFn: (a, b) => a.CUSTOMER_EMAIL.localeCompare(b.CUSTOMER_EMAIL),
    },
    {
      title: 'Transfer to CWA',
      dataIndex: 'TRANSFER_TO_CWA',
      sortFn: (a, b) => a.TRANSFER_TO_CWA.localeCompare(b.TRANSFER_TO_CWA),
    },
    {
      title: 'Transfer From',
      dataIndex: 'TRANSFER_FROM',
      sortFn: (a, b) => a.TRANSFER_FROM.localeCompare(b.TRANSFER_FROM),
    },
  ]

  reportSettlementData = []

  limitActivity = [
    {
      title: 'Player Card Number',
      dataIndex: 'playercardnumber',
      sortFn: (a, b) => a.playercardnumber - b.playercardnumber,
    },
    {
      title: 'First Name',
      dataIndex: 'firstname',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastname',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'datecreated',
      sortFn: (a, b) => a.datecreated.localeCompare(b.datecreated),
    },
    {
      title: 'Marker Limit',
      dataIndex: 'totalLimitCurrency',
      sortFn: (a, b) => a.totalLimit - b.totalLimit,
      class: 'text-right',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sortFn: (a, b) => a.status.localeCompare(b.status),
    },
  ]

  limitActivityData = []

  payments = [
    {
      title: 'Player Card Number',
      dataIndex: 'playercardnumber',
      sortFn: (a, b) => a.playercardnumber - b.playercardnumber,
    },
    {
      title: 'First Name',
      dataIndex: 'firstname',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastname',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'datecreated',
      sortFn: (a, b) => a.datecreated.localeCompare(b.datecreated),
    },
    {
      title: 'Accounting Date',
      dataIndex: 'accountingdate',
      sortFn: (a, b) => new Date(a.accountingdate).getTime() - new Date(b.accountingdate).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sortFn: (a, b) => a.status.localeCompare(b.status),
    },
    {
      title: 'Kind',
      dataIndex: 'kind',
      sortFn: (a, b) => a.kind.localeCompare(b.kind),
    },
    {
      title: 'Amount',
      dataIndex: 'debitCurrency',
      className: 'debit',
      sortFn: (a, b) => a.debitCurrency - b.debitCurrency,
      class: 'text-right',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed_by',
      sortFn: (a, b) => a.processed_by.localeCompare(b.processed_by),
    },
  ]

  paymentsData = []

  playerFees = [
    {
      title: 'Player Card Number',
      dataIndex: 'player_card_number',
      sortFn: (a, b) => a.player_card_number - b.player_card_number,
    },
    {
      title: 'First Name',
      dataIndex: 'firstname',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastname',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'Date',
      sortFn: (a, b) => a.Date.localeCompare(b.Date),
    },
    {
      title: 'Accounting Date',
      dataIndex: 'accountingdate',
      sortFn: (a, b) => new Date(a.accountingdate).getTime() - new Date(b.accountingdate).getTime(),
    },
    {
      title: 'Fee Type',
      dataIndex: 'FeeType',
      sortFn: (a, b) => a.FeeType.localeCompare(b.FeeType),
    },
    {
      title: 'Base Amount',
      dataIndex: 'BaseAmountCurrency',
      sortFn: (a, b) => a.BaseAmount - b.BaseAmount,
      class: 'text-right',
    },
    {
      title: 'Fee Amount',
      dataIndex: 'FeeAmountCurrency',
      sortFn: (a, b) => a.FeeAmount - b.FeeAmount,
      class: 'text-right',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed_by',
      sortFn: (a, b) => a.processed_by.localeCompare(b.processed_by),
    },
  ]

  playerFeesData = []

  scoringFees = [
    {
      title: 'Player Card Number',
      dataIndex: 'player_card_number',
      sortFn: (a, b) => a.player_card_number - b.player_card_number,
    },
    {
      title: 'First Name',
      dataIndex: 'firstname',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastname',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'Date',
      sortFn: (a, b) => a.Date.localeCompare(b.Date),
    },
    {
      title: 'Accounting Date',
      dataIndex: 'accountingdate',
      sortFn: (a, b) => new Date(a.accountingdate).getTime() - new Date(b.accountingdate).getTime(),
    },
    {
      title: 'Fee Type',
      dataIndex: 'FeeType',
      sortFn: (a, b) => a.FeeType.localeCompare(b.FeeType),
    },
    {
      title: 'Fee Amount',
      dataIndex: 'FeeAmountCurrency',
      sortFn: (a, b) => a.FeeAmount - b.FeeAmount,
      class: 'text-right',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed_by',
      sortFn: (a, b) => a.processed_by.localeCompare(b.processed_by),
    },
  ]
  agingCol = []
  agingCols = [
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER CARD',
      sortFn: (a, b) => a['PLAYER CARD'] - b['PLAYER CARD'],
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST NAME',
      sortFn: (a, b) => a['FIRST NAME'].localeCompare(b['FIRST NAME']),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST NAME',
      sortFn: (a, b) => a['LAST NAME'].localeCompare(b['LAST NAME']),
    },
    {
      title: 'Advance Line Available',
      dataIndex: 'AVAILABLE_C',
      sortFn: (a, b) => a['AVAILABLE'] - b['AVAILABLE'],
      class: 'text-right',
    },
    {
      title: 'Total Due',
      dataIndex: 'TOTAL_DUE_AMOUNT_C',
      sortFn: (a, b) => a['TOTAL_DUE_AMOUNT'] - b['TOTAL_DUE_AMOUNT'],
      class: 'text-right',
    },
    {
      title: 'Current',
      dataIndex: 'CURRENT_C',
      sortFn: (a, b) => a['CURRENT'] - b['CURRENT'],
      class: 'text-right',
    },
    {
      title: '1 to 7',
      dataIndex: '1-7_C',
      sortFn: (a, b) => a['1-7'] - b['1-7'],
      class: 'text-right',
    },
    {
      title: '8 to 14',
      dataIndex: '8-14_C',
      sortFn: (a, b) => a['8-14'] - b['8-14'],
      class: 'text-right',
    },
    {
      title: '15 to 21',
      dataIndex: '15-21_C',
      sortFn: (a, b) => a['15-21'] - b['15-21'],
      class: 'text-right',
    },
    {
      title: '22 to 28',
      dataIndex: '22-28_C',
      sortFn: (a, b) => a['22-28'] - b['22-28'],
      class: 'text-right',
    },
    {
      title: '> 28',
      dataIndex: '> 28_C',
      sortFn: (a, b) => a['> 28'] - b['> 28'],
      class: 'text-right',
    },
    {
      title: 'Detail - CSV',
      class: 'text-center',
    },
  ]
  agingMCols = [
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER CARD',
      sortFn: (a, b) => a['PLAYER CARD'] - b['PLAYER CARD'],
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST NAME',
      sortFn: (a, b) => a['FIRST NAME'].localeCompare(b['FIRST NAME']),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST NAME',
      sortFn: (a, b) => a['LAST NAME'].localeCompare(b['LAST NAME']),
    },
    {
      title: 'Advance Line Available',
      dataIndex: 'AVAILABLE_C',
      sortFn: (a, b) => a['AVAILABLE'] - b['AVAILABLE'],
      class: 'text-right',
    },
    {
      title: 'Total Due',
      dataIndex: 'TOTAL_DUE_AMOUNT_C',
      sortFn: (a, b) => a['TOTAL_DUE_AMOUNT'] - b['TOTAL_DUE_AMOUNT'],
      class: 'text-right',
    },
    {
      title: 'Current',
      dataIndex: 'CURRENT_C',
      sortFn: (a, b) => a['CURRENT'] - b['CURRENT'],
      class: 'text-right',
    },
    {
      title: '1 to 30',
      dataIndex: '1-30_C',
      sortFn: (a, b) => a['1-30'] - b['1-30'],
      class: 'text-right',
    },
    {
      title: '31 to 60',
      dataIndex: '31-60_C',
      sortFn: (a, b) => a['31-60'] - b['31-60'],
      class: 'text-right',
    },
    {
      title: '61 to 90',
      dataIndex: '61-90_C',
      sortFn: (a, b) => a['61-90'] - b['61-90'],
      class: 'text-right',
    },
    {
      title: '91 to 120',
      dataIndex: '91-120_C',
      sortFn: (a, b) => a['91-120'] - b['91-120'],
      class: 'text-right',
    },
    {
      title: '> 120',
      dataIndex: '> 120_C',
      sortFn: (a, b) => a['> 120'] - b['> 120'],
      class: 'text-right',
    },
    {
      title: 'Detail - CSV',
      class: 'text-center',
    },
  ]

  agingOCols = [
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER CARD',
      sortFn: (a, b) => a['PLAYER CARD'] - b['PLAYER CARD'],
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST NAME',
      sortFn: (a, b) => a['FIRST NAME'].localeCompare(b['FIRST NAME']),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST NAME',
      sortFn: (a, b) => a['LAST NAME'].localeCompare(b['LAST NAME']),
    },
    {
      title: 'Advance Line Available',
      dataIndex: 'AVAILABLE_C',
      sortFn: (a, b) => a['AVAILABLE'] - b['AVAILABLE'],
      class: 'text-right',
    },
    {
      title: 'Total Due',
      dataIndex: 'TOTAL_DUE_AMOUNT_C',
      sortFn: (a, b) => a['TOTAL_DUE_AMOUNT'] - b['TOTAL_DUE_AMOUNT'],
      class: 'text-right',
    },
    {
      title: 'Current',
      dataIndex: 'CURRENT_C',
      sortFn: (a, b) => a['CURRENT'] - b['CURRENT'],
      class: 'text-right',
    },
    {
      title: '1 to 30',
      dataIndex: '1-30_C',
      sortFn: (a, b) => a['1-30'] - b['1-30'],
      class: 'text-right',
    },
    {
      title: '31 to 60',
      dataIndex: '31-60_C',
      sortFn: (a, b) => a['31-60'] - b['31-60'],
      class: 'text-right',
    },
    {
      title: '61 to 90',
      dataIndex: '61-90_C',
      sortFn: (a, b) => a['61-90'] - b['61-90'],
      class: 'text-right',
    },
    {
      title: '91 to 180',
      dataIndex: '91-180_C',
      sortFn: (a, b) => a['91-180'] - b['91-180'],
      class: 'text-right',
    },
    {
      title: '> 180',
      dataIndex: '> 180_C',
      sortFn: (a, b) => a['> 180'] - b['> 180'],
      class: 'text-right',
    },
    {
      title: 'Detail - CSV',
      class: 'text-center',
    },
  ]

  cwaEnableDisable = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'PatronFirstName',
      sortFn: (a, b) => a.PatronFirstName - b.PatronFirstName,
    },
    {
      title: 'Last Name',
      dataIndex: 'PatronLastName',
      sortFn: (a, b) => a.PatronLastName - b.PatronLastName,
    },
    // {
    //   title: 'Location',
    //   dataIndex: 'Location',
    //   sortFn: (a, b) => a.Location.localeCompare(b.Location),
    // },
    {
      title: 'Date Modified',
      dataIndex: 'DateModified',
      sortFn: (a, b) => new Date(a.DateModified).getTime() - new Date(b.DateModified).getTime(),
    },
    {
      title: 'MTX Enabled/Disabled',
      dataIndex: 'EnabledOrDisabled',
      sortFn: (a, b) => a.EnabledOrDisabled.localeCompare(b.EnabledOrDisabled),
    },
    {
      title: 'Note',
      dataIndex: 'Note',
      sortFn: (a, b) => a.Note.localeCompare(b.Note),
    },
  ]
  CWAEnableDisableData = []

  limitAdjustment = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'PatronFirstName',
      sortFn: (a, b) => a.PatronFirstName.localeCompare(b.PatronFirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'PatronLastName',
      sortFn: (a, b) => a.PatronLastName.localeCompare(b.PatronLastName),
    },
    {
      title: 'Limit',
      dataIndex: 'Limit',
      sortFn: (a, b) => a.Limit - b.Limit,
    },
    {
      title: 'Date Modified',
      dataIndex: 'DateModified',
      sortFn: (a, b) => new Date(a.DateModified).getTime() - new Date(b.DateModified).getTime(),
    },
    {
      title: 'Modified By',
      dataIndex: 'ModifiedBy',
      sortFn: (a, b) => a.ModifiedBy.localeCompare(b.ModifiedBy),
    },
    // {
    //   title: 'Authorized By',
    //     dataIndex: 'authorized_by',
    //     sortFn: (a, b) => a.authorized_by.localeCompare(b.authorized_by),
    // },
  ]

  patronCwa = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'Calendar Date',
      dataIndex: 'CalendarDate',
      sortFn: (a, b) => new Date(a.CalendarDate).getTime() - new Date(b.CalendarDate).getTime(),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'OpeningBalance',
      sortFn: (a, b) => a.OpeningBalance.localeCompare(b.OpeningBalance),
      class: 'text-right',
    },
    {
      title: 'Location',
      dataIndex: 'Location',
      sortFn: (a, b) => a.Location.localeCompare(b.Location),
    },
    {
      title: 'Repository Deposit',
      dataIndex: 'Deposit',
      sortFn: (a, b) => a.Deposit - b.Deposit,
      class: 'text-right',
    },
    {
      title: 'Wat In',
      dataIndex: 'WATin',
      sortFn: (a, b) => a.WATin - b.WATin,
      class: 'text-right',
    },
    {
      title: 'Wat Out',
      dataIndex: 'WATout',
      sortFn: (a, b) => a.WATout - b.WATout,
      class: 'text-right',
    },
    {
      title: 'Wat Win',
      dataIndex: 'WATwin',
      sortFn: (a, b) => a.WATwin - b.WATwin,
      class: 'text-right',
    },
    {
      title: 'Repository Withdrawal',
      dataIndex: 'Withdrawal',
      sortFn: (a, b) => a.Withdrawal - b.Withdrawal,
      class: 'text-right',
    },
    {
      title: 'Adjustment',
      dataIndex: 'Adjustment',
      sortFn: (a, b) => a.Adjustment - b.Adjustment,
      class: 'text-right',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'EndingBalance',
      sortFn: (a, b) => a.EndingBalance - b.EndingBalance,
      class: 'text-right',
    },
  ]

  activitySummary = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'MT Withdrawal',
      dataIndex: 'MTWithdrawal',
      sortFn: (a, b) => a.MTWithdrawal - b.MTWithdrawal,
      class: 'text-right',
    },
    {
      title: 'MT Withdrawal From Ext',
      dataIndex: 'MTWithdrawalExt',
      sortFn: (a, b) => a.MTWithdrawalExt - b.MTWithdrawalExt,
      class: 'text-right',
    },
    {
      title: 'MT Withdrawal From Ext. Pending',
      dataIndex: 'Pending',
      sortFn: (a, b) => a.Pending - b.Pending,
      class: 'text-right',
    },
    {
      title: 'MT Withdrawal From Ext. Cancelled',
      dataIndex: 'MTWithdrawalfromExtCancelled',
      sortFn: (a, b) => a.MTWithdrawalfromExtCancelled - b.MTWithdrawalfromExtCancelled,
      class: 'text-right',
    },
    {
      title: 'CWA MT Payment',
      dataIndex: 'CWAMTPayment',
      sortFn: (a, b) => a.CWAMTPayment - b.CWAMTPayment,
      class: 'text-right',
    },
    {
      title: 'Cash MT Payment',
      dataIndex: 'CashMtPayment',
      sortFn: (a, b) => a.CashMtPayment - b.CashMtPayment,
      class: 'text-right',
    },
    {
      title: 'MT Fee',
      dataIndex: 'MTFee',
      sortFn: (a, b) => a.MTFee - b.MTFee,
      class: 'text-right',
    },
    {
      title: 'Last Mod By',
      dataIndex: 'LastModBy',
      sortFn: (a, b) => a.LastModBy.localeCompare(b.LastModBy),
    },
    {
      title: 'Gaming Date',
      dataIndex: 'GamingDate',
      sortFn: (a, b) => new Date(a.GamingDate).getTime() - new Date(b.GamingDate).getTime(),
    },
    {
      title: 'Calendar Date',
      dataIndex: 'CalendarDate',
      sortFn: (a, b) => new Date(a.CalendarDate).getTime() - new Date(b.CalendarDate).getTime(),
    },
    {
      title: 'Note',
      dataIndex: 'Note',
      sortFn: (a, b) => a.Note.localeCompare(b.Note),
    },
  ]

  historyReport = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'Credit Status',
      dataIndex: 'CreditStatus',
      sortFn: (a, b) => a.CreditStatus.localeCompare(b.CreditStatus),
    },
    {
      title: 'Limit Type',
      dataIndex: 'LimitType',
      sortFn: (a, b) => a.LimitType.localeCompare(b.LimitType),
    },
    {
      title: 'New Perm. Credit Line',
      dataIndex: 'NewPermanentCreditLine',
      sortFn: (a, b) => a.NewPermanentCreditLine - b.NewPermanentCreditLine,
      class: 'text-right',
    },
    {
      title: 'New Used Amount',
      dataIndex: 'Amount',
      sortFn: (a, b) => a.Amount - b.Amount,
      class: 'text-right',
    },
    {
      title: 'Old Perm. Credit Line',
      dataIndex: 'Line',
      sortFn: (a, b) => a.Line - b.Line,
      class: 'text-right',
    },
    {
      title: 'Old Used Amount',
      dataIndex: 'OldUsedAmount',
      sortFn: (a, b) => a.OldUsedAmount - b.OldUsedAmount,
      class: 'text-right',
    },
    {
      title: 'Date Modified',
      dataIndex: 'DateModified',
      sortFn: (a, b) => new Date(a.DateModified).getTime() - new Date(b.DateModified).getTime(),
    },
    {
      title: 'Authorized By',
      dataIndex: 'User',
      sortFn: (a, b) => a.User.localeCompare(b.User),
    },
  ]

  feeReport = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'PatronFirstName',
      sortFn: (a, b) => a.PatronFirstName.localeCompare(b.PatronFirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'PatronLastName',
      sortFn: (a, b) => a.PatronLastName.localeCompare(b.PatronLastName),
    },
    {
      title: 'Fee',
      dataIndex: 'Fee',
      sortFn: (a, b) => a.Fee - b.Fee,
      class: 'text-right',
    },
    {
      title: 'Gaming Date',
      dataIndex: 'GamingDate',
      sortFn: (a, b) => new Date(a.GamingDate).getTime() - new Date(b.GamingDate).getTime(),
    },
    {
      title: 'Calendar Date/Time',
      dataIndex: 'CalendarDate',
      sortFn: (a, b) => new Date(a.CalendarDate).getTime() - new Date(b.CalendarDate).getTime(),
    },
    {
      title: 'Last Mod By',
      dataIndex: 'LastModBy',
      sortFn: (a, b) => a.LastModBy.localeCompare(b.LastModBy),
    },
  ]

  cwaLiability = [
    {
      title: 'Patron ID',
      dataIndex: 'patron_id',
      sortFn: (a, b) => a.patron_id - b.patron_id,
    },

    {
      title: 'Patron Name',
      dataIndex: 'patron_name',
      sortFn: (a, b) => a.patron_name.localeCompare(b.patron_name),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'beginning_balance',
      sortFn: (a, b) => a.beginning_balance - b.beginning_balance,
    },
    {
      title: 'Device Withdrawal',
      dataIndex: 'device_withdrawal',
      sortFn: (a, b) => a.device_withdrawal - b.device_withdrawal,
    },
    {
      title: 'Device Deposit',
      dataIndex: 'device_deposit',
      sortFn: (a, b) => a.device_deposit - b.device_deposit,
    },
    {
      title: 'Wat Win',
      dataIndex: 'wat_win',
      sortFn: (a, b) => a.wat_win - b.wat_win,
    },
    {
      title: 'Repository Withdrawal',
      dataIndex: 'repository_withdrawal',
      sortFn: (a, b) => a.repository_withdrawal - b.repository_withdrawal,
    },
    {
      title: 'Adjustment',
      dataIndex: 'adjustment',
      sortFn: (a, b) => a.adjustment - b.adjustment,
    },
    {
      title: 'Delta',
      dataIndex: 'delta',
      sortFn: (a, b) => a.delta - b.delta,
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ending_balance',
      sortFn: (a, b) => a.ending_balance - b.ending_balance,
    },
  ]

  cwaDetail = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'PatronFirstName',
      sortFn: (a, b) => a.PatronFirstName.localeCompare(b.PatronFirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'PatronLastName',
      sortFn: (a, b) => a.PatronLastName.localeCompare(b.PatronLastName),
    },
    {
      title: 'Machine',
      dataIndex: 'Machine',
      sortFn: (a, b) => a.Machine - b.Machine,
    },
    {
      title: 'Machine Ticket',
      dataIndex: 'MachineTicketNumber',
      sortFn: (a, b) => a.MachineTicketNumber - b.MachineTicketNumber,
    },
    {
      title: 'Transaction',
      dataIndex: 'Transaction',
      sortFn: (a, b) => a.Transaction.localeCompare(b.Transaction),
    },
    {
      title: 'Debit',
      dataIndex: 'Debit',
      sortFn: (a, b) => a.Debit - b.Debit,
    },
    {
      title: 'Credit',
      dataIndex: 'Credit',
      sortFn: (a, b) => a.Credit - b.Credit,
    },
    {
      title: 'Gaming Date',
      dataIndex: 'GamingDate',
      sortFn: (a, b) => new Date(a.GamingDate).getTime() - new Date(b.GamingDate).getTime(),
    },
    {
      title: 'Calendar Date/Time',
      dataIndex: 'CalendarDateTime',
      sortFn: (a, b) =>
        new Date(a.CalendarDateTime).getTime() - new Date(b.CalendarDateTime).getTime(),
    },
  ]
  CwaDetailData = []
  cwaAdjustment = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'Gaming Date',
      dataIndex: 'GamingDate',
      sortFn: (a, b) => a.GamingDate - b.GamingDate,
    },
    {
      title: 'Location',
      dataIndex: 'Location',
      sortFn: (a, b) => a.Location - b.Location,
    },
    {
      title: 'Ticket No.',
      dataIndex: 'TicketNumber',
      sortFn: (a, b) => a.TicketNumber - b.TicketNumber,
    },
    {
      title: 'Adjustment',
      dataIndex: 'Adjustment',
      sortFn: (a, b) => a.Adjustment - b.Adjustment,
    },
    {
      title: 'Reason',
      dataIndex: 'Reason',
      sortFn: (a, b) => a.Reason - b.Reason,
    },
    {
      title: 'Approved By',
      dataIndex: 'ApprovedBy',
      sortFn: (a, b) => a.ApprovedBy - b.ApprovedBy,
    },
    {
      title: 'Date/TIme',
      dataIndex: 'CreateDate',
      sortFn: (a, b) => a.CreateDate - b.CreateDate,
    },
    {
      title: 'User',
      dataIndex: 'User',
      sortFn: (a, b) => a.User - b.User,
    },
  ]
  CwaAdjustmentData = []

  mtSummary = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'Status',
      dataIndex: 'Status',
      sortFn: (a, b) => a.Status - b.Status,
    },
    {
      title: 'Accepted Line',
      dataIndex: 'AcceptedLine',
      sortFn: (a, b) => a.AcceptedLine - b.AcceptedLine,
      class: 'text-right',
    },
    {
      title: 'Balance',
      dataIndex: 'Balance',
      sortFn: (a, b) => a.Balance.localeCompare(b.Balance),
      class: 'text-right',
    },
    {
      title: 'Available Line',
      dataIndex: 'AvailableLine',
      sortFn: (a, b) => a.AvailableLine.localeCompare(b.AvailableLine),
      class: 'text-right',
    },
    {
      title: 'Modified Date',
      dataIndex: 'ModifiedDate',
      sortFn: (a, b) => a.ModifiedDate - b.ModifiedDate,
    },
    {
      title: 'ProcessedBy',
      dataIndex: 'Processed By',
      sortFn: (a, b) => a.ProcessedBy - b.ProcessedBy,
    },
  ]

  underwriting = [
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER_CARD',
      sortFn: (a, b) => a.PLAYER_CARD - b.PLAYER_CARD,
    },
    {
      title: 'First Name',
      dataIndex: 'PATRON_FIRST_NAME',
      sortFn: (a, b) => a.PATRON_FIRST_NAME.localeCompare(b.PATRON_FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'PATRON_LAST_NAME',
      sortFn: (a, b) => a.PATRON_LAST_NAME.localeCompare(b.PATRON_LAST_NAME),
    },
    {
      title: 'UWG Config',
      dataIndex: 'UWG_CONFIG',
      sortFn: (a, b) => a.UWG_CONFIG.localeCompare(b.UWG_CONFIG),
    },
    {
      title: 'Line Offer',
      dataIndex: 'LINE_OFFER',
      sortFn: (a, b) => a.LINE_OFFER - b.LINE_OFFER,
      class: 'text-right',
    },
    {
      title: 'Line Accepted',
      dataIndex: 'LINE_ACCEPTED',
      sortFn: (a, b) => a.LINE_ACCEPTED - b.LINE_ACCEPTED,
      class: 'text-right',
    },
    {
      title: 'Age',
      dataIndex: 'AGE',
      sortFn: (a, b) => a.AGE - b.AGE,
      class: 'text-right',
    },
    {
      title: 'Bank Linked',
      dataIndex: 'BANK_LINKED',
      sortFn: (a, b) => a.BANK_LINKED - b.BANK_LINKED,
    },
    {
      title: 'Verified Income',
      dataIndex: 'VERIFIED_INCOME',
      sortFn: (a, b) => a.VERIFIED_INCOME - b.VERIFIED_INCOME,
    },
    {
      title: 'Monthly Income',
      dataIndex: 'MONTHLY_INCOME',
      sortFn: (a, b) => a.MONTHLY_INCOME - b.MONTHLY_INCOME,
      class: 'text-right',
    },
    {
      title: 'THEO',
      dataIndex: 'THEO',
      sortFn: (a, b) => a.THEO - b.THEO,
      class: 'text-right',
    },
    {
      title: 'Months in Club',
      dataIndex: 'MONTHS_IN_CLUB',
      sortFn: (a, b) => a.MONTHS_IN_CLUB - b.MONTHS_IN_CLUB,
      class: 'text-right',
    },
    {
      title: 'Vantage Score',
      dataIndex: 'VANTAGE_SCORE',
      sortFn: (a, b) => a.VANTAGE_SCORE - b.VANTAGE_SCORE,
      class: 'text-right',
    },
    {
      title: 'OFAC',
      dataIndex: 'OFAC',
      sortFn: (a, b) => a.OFAC - b.OFAC,
    },
    {
      title: 'Remarks',
      dataIndex: 'REMARKS',
      sortFn: (a, b) => a.REMARKS - b.REMARKS,
    },
    {
      title: 'Hot Address',
      dataIndex: 'HOT_ADDRESS',
      sortFn: (a, b) => a.HOT_ADDRESS - b.HOT_ADDRESS,
    },
    {
      title: 'Date Created',
      dataIndex: 'CREDIT_FACTOR_CREATE_DATE',
      sortFn: (a, b) => a.CREDIT_FACTOR_CREATE_DATE - b.CREDIT_FACTOR_CREATE_DATE,
    },
    {
      title: 'Date Modified',
      dataIndex: 'CREDIT_FACTOR_UPDATE_DATE',
      sortFn: (a, b) => a.CREDIT_FACTOR_UPDATE_DATE - b.CREDIT_FACTOR_UPDATE_DATE,
    },
    {
      title: 'Status',
      dataIndex: 'CREDIT_FACTOR_STATUS',
      sortFn: (a, b) => a.CREDIT_FACTOR_STATUS - b.CREDIT_FACTOR_STATUS,
    },
  ]

  cashierCwa = [
    {
      title: 'Patron Name',
      dataIndex: 'patron_name',
      sortFn: (a, b) => a.patron_name.localeCompare(b.patron_name),
    },
    {
      title: 'Patron ID',
      dataIndex: 'patron_id',
      sortFn: (a, b) => a.patron_id - b.patron_id,
    },
    {
      title: 'Gaming Date',
      dataIndex: 'gaming_date',
      sortFn: (a, b) => new Date(a.gaming_date).getTime() - new Date(b.gaming_date).getTime(),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      sortFn: (a, b) => a.location.localeCompare(b.location),
    },

    {
      title: 'Ticket No.',
      dataIndex: 'ticket_number',
      sortFn: (a, b) => a.ticket_number - b.ticket_number,
    },
    {
      title: 'Adjustment',
      dataIndex: 'adjustment',
      sortFn: (a, b) => a.adjustment - b.adjustment,
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
    {
      title: 'Approved By',
      dataIndex: 'approved_by',
      sortFn: (a, b) => a.approved_by.localeCompare(b.approved_by),
    },
    {
      title: 'Date/Time',
      dataIndex: 'calendar_date',
      sortFn: (a, b) => new Date(a.calendar_date).getTime() - new Date(b.calendar_date).getTime(),
    },
    {
      title: 'User',
      dataIndex: 'user',
      sortFn: (a, b) => a.user.localeCompare(b.user),
    },
  ]

  pmfCol = [
    {
      title: 'Player Id',
      dataIndex: 'PLAYER ID',
      sortFn: (a, b) => a['PLAYER ID'] - b['PLAYER ID'],
      dataCsv: 'PLAYER ID',
    },
    {
      title: 'Daily Maximum Advance',
      dataIndex: 'DAILY MAXIMUM ADVANCED',
      sortFn: (a, b) => a['DAILY MAXIMUM ADVANCE'].localeCompare(b['DAILY MAXIMUM ADVANCE']),
      class: 'text-right',
      dataCsv: 'dma',
    },
    {
      title: 'PMF Earned',
      dataIndex: 'PMF EARNED',
      sortFn: (a, b) => a['PMF EARNED'].localeCompare(b['PMF EARNED']),
      class: 'text-right',
      dataCsv: 'pmfe',
    },
    {
      title: 'PMF Due',
      dataIndex: 'PMF DUE',
      sortFn: (a, b) => a['PMF DUE'] - b['PMF DUE'],
      class: 'text-right',
      dataCsv: 'pmfd',
    },
    {
      title: 'PMF Unbilled',
      dataIndex: 'PMF UNBILLED',
      sortFn: (a, b) => a['PMF UNBILLED'] - b['PMF UNBILLED'],
      class: 'text-right',
      dataCsv: 'pmfu',
    },
  ]

  psrCol = [
    {
      title: 'Player Card Number',
      dataIndex: 'PlayerCardNumber',
      sortFn: (a, b) => a.PlayerCardNumber - b.PlayerCardNumber,
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.FirstName.localeCompare(b.FirstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.LastName.localeCompare(b.LastName),
    },
    {
      title: 'Status',
      dataIndex: 'PatronStatus',
      sortFn: (a, b) => a.PatronStatus.localeCompare(b.PatronStatus),
    },
    {
      title: 'Link Bank Account Status',
      dataIndex: 'LinkBankAccountStatus',
      sortFn: (a, b) => a.LinkBankAccountStatus.localeCompare(b.LinkBankAccountStatus),
    },
    {
      title: 'Available Line Limit',
      dataIndex: 'MarkerLimit',
      sortFn: (a, b) => a.MarkerLimit - b.MarkerLimit,
      class: 'text-right',
      dataCsv: 'psrLimit',
    },
    {
      title: 'Date Accepted',
      dataIndex: 'DateAccepted',
      sortFn: (a, b) => new Date(a.DateAccepted).getTime() - new Date(b.DateAccepted).getTime(),
    },
    {
      title: 'Minimum Due',
      dataIndex: 'MinimumDueAmount',
      sortFn: (a, b) => a.MinimumDueAmount - b.MinimumDueAmount,
      class: 'text-right',
      dataCsv: 'MinimumDueAmount',
    },
    // {
    //   title: 'Current Balance',
    //   dataIndex: 'CurrentBalance',
    //   sortFn: (a, b) => a.CurrentBalance - b.CurrentBalance,
    //   class: 'text-right',
    //   dataCsv: 'psrBalance',
    // },
    {
      title: 'Due Date',
      dataIndex: 'MarkerDue',
      sortFn: (a, b) => new Date(a.MarkerDue).getTime() - new Date(b.MarkerDue).getTime(),
    },
    {
      title: 'Outstanding Balance',
      dataIndex: 'OutstandingBalance',
      sortFn: (a, b) => a.OutstandingBalance - b.OutstandingBalance,
      class: 'text-right',
      dataCsv: 'psrOutsBalance',
    },
    {
      title: 'Surplus Cash',
      dataIndex: 'Surplus',
      sortFn: (a, b) => a.Surplus - b.Surplus,
      class: 'text-right',
      dataCsv: 'psrSurplus',
    },
    // {
    //   title: 'Card Level',
    //   dataIndex: 'card_level',
    //   sortFn: (a, b) => a.card_level.localeCompare(b.card_level),
    // },
  ]

  progManagementFeesData: any = []
  scoringFeesData = []
  programFeesData = []
  patronLiabilityData: any = []
  historyData = []
  activitySummaryData = []
  psrData = []
  today = new Date()
  yesterday = new Date()
  version: any = ''
  disabledDate = (current: Date): boolean =>
    // Can not select days before today and today
    differenceInCalendarDays(current, this.yesterday) > 0

  ngOnInit(): void {
    this.getReadAccess()
    this.yesterday.setDate(this.yesterday.getDate() - 1)
    this.agingDate = this.yesterday
    this.activatedRoute.params.subscribe(params => {
      this.changeTab(params.id)
    })
    if (this.tabSelected == '10' || this.tabSelected == '11') {
      this.dateRange = [this.today, this.today]
    }
    this.getVersion()
  }

  getVersion() {
    return
    // return this.report.releaseVersion().subscribe(async (data: any) => {
    //   if (data.data[0].BUILD) this.version = 'v' + data.data[0].BUILD
    // })
  }

  getReadAccess() {
    this.subTabsWithPermissions = this.subTabs
      .filter(x => this.permission.hasAccessTo(x.code, 'R'))
      .map(tab => {
        return tab
      })
  }
  currentSize: any
  currentIndex: any

  changeTab(tab) {
    if (this.tabSelected != tab) {
      this.filteredTable = []
      this.defFilterBy = []
      this.keyword = ''
      this.dateRange = []
      this.filterBy = []
      this.pageIndex = 1
    }

    this.tabSelected = tab
    if (tab === '1') {
      this.getReportWageringBalanceSummaryOverall()
      this.report_fields = this.wageringBalanceSummaryOverall
    } else if (tab === '2') {
      this.getReportWageringDetailedReport()
      this.report_fields = this.wageringDetailedReport
    } else if (tab === '3') {
      this.getReportPaymentActivity('All')
      this.report_fields = this.payments
    } else if (tab === '4') {
      this.getReportFeesActivity()
      this.report_fields = this.playerFees
    } else if (tab === '5') {
      this.getReportScoringFees()
      this.report_fields = this.scoringFees
    } else if (tab === '6') {
      this.getReportProgramFees()
      this.report_fields = this.playerFees
    } else if (tab === '7') {
      // this.getAgingReport()
      // this.report_fields = this.agingCol
    } else if (tab === '8') {
      this.getCWAEnableDisable()
      this.report_fields = this.cwaEnableDisable
    } else if (tab === '9') {
      this.getReportLimitAdjustment()
      this.report_fields = this.limitAdjustment
    } else if (tab === '10') {
      this.getPatronCwaDetails()
      this.report_fields = this.patronCwa
    } else if (tab === '11') {
      this.getActivitySummary()
      this.report_fields = this.activitySummary
    } else if (tab === '12') {
      this.getReportHistory()
      this.report_fields = this.historyReport
    } else if (tab === '13') {
      this.getReportFee()
      this.report_fields = this.feeReport
    } else if (tab === '14') {
      this.getPatronLiability()
      this.report_fields = this.feeReport
    } else if (tab === '15') {
      this.getCwaDetail()
      this.report_fields = this.cwaDetail
    } else if (tab === '16') {
      this.getCwaAdjustment()
      this.report_fields = this.cwaAdjustment
    } else if (tab === '17') {
      this.getReportMTSummary()
      this.report_fields = this.mtSummary
    } else if (tab === '18') {
      this.getUnderwritingReport()
      this.report_fields = this.underwriting
    } else if (tab === '21') {
      this.getReportPSR()
      this.report_fields = this.psrCol
    } else if (tab === '22') {
      this.getReportSettlement()
      this.reportSettlement
    }
    this.currentSize = this.pageSize
    this.currentIndex = this.pageIndex
    if (this.report_fields) {
      this.defFilterBy = []
      this.report_fields.map(e => {
        let data = e.dataIndex.replace(/currency/gi, '')
        this.defFilterBy.push(data)
      })
    }
  }
  selectedStat: any = 'All'
  changePaymentTab(api) {
    if (api != this.selectedStat) {
      this.filteredTable = []
      this.defFilterBy = []
      this.keyword = ''
      this.dateRange = []
      this.filterBy = []
      this.pageSize = 10
      this.pageIndex = 1
    }
    if (this.report_fields) {
      this.defFilterBy = []
      this.report_fields.map(e => {
        let data = e.dataIndex.replace(/currency/gi, '')
        this.defFilterBy.push(data)
      })
    }
    this.selectedStat = api
    this.getReportPaymentActivity(api)
  }
  getReportScoringFees() {
    // this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportScoringFee({
        // limit: this.pageSize,
        // page: this.pageIndex,
        // options: this.options
      }),
    )
    this.store.pipe(select(Reducers.getReportScoringFee)).subscribe(state => {
      const dataList = state.ReportScoringFee
      setTimeout(() => {
        if (dataList) {
          this.scoringFeesData = dataList.data
          this.filtered_scoringFees = this.scoringFeesData
        }
      }, 250)
    })
  }
  getReportProgramFees() {
    // this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportProgramFee({
        // limit: this.pageSize,
        // page: this.pageIndex,
        // options: this.options
      }),
    )
    this.store.pipe(select(Reducers.getReportProgramFee)).subscribe(state => {
      const dataList = state.ReportProgramFee
      setTimeout(() => {
        if (dataList) {
          this.programFeesData = dataList.data
          this.filtered_programFees = this.programFeesData
        }
      }, 250)
    })
  }
  options: any
  setOptions() {
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''

    if (this.search == true) this.pageIndex = 1
    this.search = false

    if ((this.filterBy && this.keyword) || (this.dateRange && this.dateRange.length > 0)) {
      // this.pageIndex = this.pageIndex > 1 ? 1 : this.pageIndex
      let filters = this.filterBy.length > 0 ? this.filterBy : this.defFilterBy
      let filterby = filters
        .join('|')
        .toLowerCase()
        .replace(/_/g, '')
        .replace(/currency/gi, '')
      this.options = {
        filter: filterby,
        value: this.keyword,
        startdate: start,
        enddate: end,
      }
    } else {
      this.options = ''
    }
  }
  search: Boolean = false
  getReportWageringBalanceSummaryOverall() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWageringBalanceSummaryOverall({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportWageringBalanceSummaryOverall)).subscribe(state => {
      const dataList = state.ReportWageringBalanceSummaryOverall
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.wageringBalanceSummaryOverallData = dataList.data
          this.filtered_wageringBalanceSummaryOverall = this.wageringBalanceSummaryOverallData
          this.filtered_wageringBalanceSummaryOverall.sort((a, b) => {
            return new Date(`${a.TRANSACTION_CREATE_DATE}`).getTime() >
              new Date(`${b.TRANSACTION_CREATE_DATE}`).getTime()
              ? -1
              : 1
          })
        }
      }, 250)
    })
  }
  getReportWageringDetailedReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWageringDetailedReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportWageringDetailedReport)).subscribe(state => {
      const dataList = state.ReportWageringDetailedReport
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.wageringDetailedReportData = dataList.data
          this.filtered_wageringDetailedReport = this.wageringDetailedReportData
          this.filtered_wageringDetailedReport.sort((a, b) => {
            return new Date(`${a.TRANSACTION_CREATE_DATE}`).getTime() >
              new Date(`${b.TRANSACTION_CREATE_DATE}`).getTime()
              ? -1
              : 1
          })
        }
      }, 250)
    })
  }
  getReportSettlement() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportSettlement({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportSettlement)).subscribe(state => {
      const settlementList = state.ReportSettlement
      setTimeout(() => {
        if (settlementList) {
          this.pageTotal = settlementList.total
          this.reportSettlementData = settlementList.data
          this.filtered_report_settlement = this.reportSettlementData
          this.filtered_wageringBalanceSummaryOverall.sort((a, b) => {
            return new Date(`${a.TRANSACTION_CREATE_DATE}`).getTime() >
              new Date(`${b.TRANSACTION_CREATE_DATE}`).getTime()
              ? -1
              : 1
          })
        }
      }, 250)
    })
  }
  filterTableWageringBalanceSummaryOverall() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        ignoreLocation: true,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.wageringBalanceSummaryOverallData)
      } else {
        this.filtered_wageringBalanceSummaryOverall = this.wageringBalanceSummaryOverallData
      }

      const lists = this.filtered_wageringBalanceSummaryOverall
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_wageringBalanceSummaryOverall = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.wageringBalanceSummaryOverallData)
      } else {
        this.getReportWageringBalanceSummaryOverall()
      }
    }
  }
  filterTableWageringDetailedReport() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        ignoreLocation: true,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.wageringDetailedReport)
      } else {
        this.filtered_wageringDetailedReport = this.wageringDetailedReportData
      }

      const lists = this.filtered_wageringDetailedReport
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_wageringDetailedReport = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.wageringDetailedReportData)
      } else {
        this.getReportWageringDetailedReport()
      }
    }
  }
  filterTableReportSettlement() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        ignoreLocation: true,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.reportSettlementData)
      } else {
        this.filtered_report_settlement = this.reportSettlementData
      }

      const lists = this.filtered_report_settlement
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_report_settlement = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.reportSettlementData)
      } else {
        this.getReportSettlement()
      }
    }
  }
  getCWAEnableDisable() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCWAEnableDisable({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportCWAEnableDisable)).subscribe(state => {
      const dataList = state.ReportCWAEnableDisable
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.CWAEnableDisableData = dataList.data
          this.filtered_CWAEnableDisable = this.CWAEnableDisableData
        }
      }, 250)
    })
  }
  filterTableCWAEnableDisable() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        ignoreLocation: true,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.CWAEnableDisableData)
      } else {
        this.filtered_CWAEnableDisable = this.CWAEnableDisableData
      }

      const lists = this.filtered_CWAEnableDisable
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_CWAEnableDisable = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.CWAEnableDisableData)
      } else {
        this.getCWAEnableDisable()
      }
    }
  }

  getReportLimitActivity() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportLimitActivity({
        limit: 10000,
        page: 1,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportLimitActivity)).subscribe(state => {
      const dataList = state.ReportLimitActivity
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total

          this.limitActivityData = dataList.data
          this.filtered_limitActivity = this.limitActivityData
          this.filteredTable = this.filtered_limitActivity
        }
      }, 250)
    })
  }

  filterTableLimitActivity() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.limitActivityData)
      } else {
        this.filtered_limitActivity = this.limitActivityData
      }
      const lists = this.filtered_limitActivity
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_limitActivity = this.filteredTable
    } else {
      if (this.dateRange.length > 0) this.onChange(this.dateRange, this.limitActivityData)
      else this.getReportLimitActivity()
    }
  }

  getReportPaymentActivity(api?) {
    this.store.dispatch(new ReportActions.Reset())
    this.filtered_payments = []
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPaymentActivity({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        api: api,
      }),
    )
    this.store.pipe(select(Reducers.getReportPaymentActivity)).subscribe(
      state => {
        const dataList = state.ReportPaymentActivity
        setTimeout(() => {
          if (dataList) {
            this.report_total = dataList.Totaldata
            this.pageTotal = dataList.total
            this.paymentsData = dataList.data
            this.filtered_payments = this.paymentsData
          }
        }, 250)
      },
      err => {
        this.filtered_payments = []
      },
    )
  }

  filterTablePaymentActivity() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.paymentsData)
      } else {
        this.filtered_payments = this.paymentsData
      }
      const lists = this.filtered_payments
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_payments = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.paymentsData)
      } else {
        this.getReportPaymentActivity()
      }
    }
  }

  getReportFeesActivity() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportFeeActivity({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportFeeActivity)).subscribe(state => {
      const dataList = state.ReportFeeActivity
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total

          this.playerFeesData = dataList.data
          this.filtered_playerFees = this.playerFeesData
        }
      }, 250)
    })
  }

  filterTableFeesActivity() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.playerFeesData)
      } else {
        this.filtered_playerFees = this.playerFeesData
      }
      const lists = this.filtered_playerFees
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_playerFees = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.playerFeesData)
      } else {
        this.getReportFeesActivity()
      }
    }
  }
  filterTableScoringFees() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.scoringFeesData)
      } else {
        this.filtered_scoringFees = this.scoringFeesData
      }
      const lists = this.filtered_scoringFees
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_scoringFees = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.scoringFeesData)
      } else {
        this.getReportScoringFees()
      }
    }
  }
  filterTableProgramFees() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.programFeesData)
      } else {
        this.filtered_programFees = this.programFeesData
      }
      const lists = this.filtered_programFees
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_programFees = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.programFeesData)
      } else {
        this.getReportProgramFees()
      }
    }
  }

  getAgingReport() {
    this.agingCol =
      this.agingBy == 'm' ? this.agingMCols : this.agingBy == 'w' ? this.agingCols : this.agingOCols
    const date = this.agingDate ? moment(this.agingDate).format('YYYY-MM-DD') : ''
    this.aging_data = []
    this.aging_overview = {
      TotalAmount: [],
      TotalCount: [],
      TotalAmountPercentage: [],
      TotalCountPercentage: [],
    }
    this.filtered_aging_data = []
    const weekly = ['1-7', '8-14', '15-21', '22-28', '> 28']
    const monthly = ['1-30', '31-60', '61-90', '91-120', '> 120']
    const origination = ['1-30', '31-60', '61-90', '91-180', '> 180']
    let others = ['AVAILABLE', 'TOTAL_DUE_AMOUNT', 'CURRENT']
    // if (this.agingBy == 'o') others = others.filter(item => item !== 'CURRENT')
    const selected_by = this.agingBy == 'm' ? monthly : this.agingBy == 'w' ? weekly : origination
    this.selectedCols = selected_by
    const currencies = selected_by.concat(others)
    let defHeader = ['Total', '', '', 'Advance Line Available', 'Total Due', 'Current']
    // if (this.agingBy == 'o') defHeader = defHeader.filter(item => item !== 'Current')

    this.agingHeader = defHeader.concat(selected_by)
    this.defFilterBy = []
    this.agingCol.map(e => {
      if (e.dataIndex) this.defFilterBy.push(e.dataIndex)
    })
    // currencies.map(c => {
    //   this.defFilterBy.push(c)
    // })
    return this.report.getAgingReport(date, this.agingBy).subscribe(async (data: any) => {
      if (data) {
        data.Data = data.Data.map(v => {
          currencies.map(s => {
            v[`${s}_C`] = v[s] ? this.misc.transformCurrency(v[s]) : 0
          })
          return v
        })
        this.aging_data = data.Data
        this.pageTotal = this.aging_data.length
        if (this.pageTotal > 100) {
          this.pageOptions = [10, 20, 50, 100, this.pageTotal]
        } else {
          this.pageOptions = [10, 20, 50, 100]
        }
        this.filtered_aging_data = this.aging_data
        if (this.keyword !== '') this.filterAgingReport()
        this.aging_overview['TotalAmount'] = data['TotalAmount']
        this.aging_overview['TotalAmountPercentage'] = data['TotalAmountPercentage']
        this.aging_overview['TotalCount'] = data['TotalCount']
        this.aging_overview['TotalCountPercentage'] = data['TotalCountPercentage']
      }
    })
  }
  filterAgingReport() {
    this.defFilterBy = []
    this.agingCol.map(e => {
      if (e.dataIndex) this.defFilterBy.push(e.dataIndex)
    })
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      this.filtered_aging_data = this.aging_data
      const lists = this.filtered_aging_data
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_aging_data = this.filteredTable
    } else {
      this.getAgingReport()
    }
  }

  replaceTable(data) {
    this.filtered_payments = []
    if (this.tabSelected === '1') {
      this.filtered_wageringBalanceSummaryOverall = data
    } else if (this.tabSelected === '2') {
      this.filtered_limitActivity = data
    } else if (this.tabSelected === '3') {
      this.filtered_payments = data
    } else if (this.tabSelected === '4') {
      this.filtered_playerFees = data
    } else if (this.tabSelected === '5') {
      this.filtered_scoringFees = data
    } else if (this.tabSelected === '6') {
      this.filtered_programFees = data
    }
  }

  filterTable(table, originalTable) {
    const options = {
      tokenize: true,
      fieldNormWeight: 0,
      threshold: 0.0,
      location: 0,
      distance: 300,
      maxPatternLength: 32,
      minMatchCharLength: 1,
      ignoreLocation: true,
      keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
    }

    const lists = table
    const fuse = new Fuse(lists, options)
    this.filteredTable = lists
    this.filteredTable = this.keyword
      ? fuse.search(this.keyword).map(item => {
          return item.item
        })
      : lists

    this.replaceTable(this.filteredTable)

    if (this.dateRange.length > 0 && this.keyword == '') {
      this.onChange(this.dateRange, originalTable)
    }
  }
  onCalendarChange(result: Array<Date | null>): void {}

  onChange(date, table): void {
    let date_format = 'YYYY-MM-DD'
    let field = 'datecreated'

    if (this.tabSelected == '1') {
      field = 'TRANSACTION_CREATE_DATE'
    } else if (this.tabSelected == '4' || this.tabSelected == '5' || this.tabSelected == '6')
      field = 'Date'

    const start = moment(date[0]).format(date_format)
    const end = moment(date[1]).format(date_format)

    this.filteredTable =
      date.length > 0
        ? table.filter(a => {
            return (
              moment(a[field]).format(date_format) >= moment(start).format(date_format) &&
              moment(a[field]).format(date_format) <= moment(end).format(date_format)
            )
          })
        : table

    if (date.length == 0) {
      this.changeTab(this.tabSelected) // to reset to original data
    }
    this.replaceTable(this.filteredTable)
  }

  JsonFields: any = []
  JsonData: any
  JsonTable: any
  loadingJson: boolean = false

  setJson(title, pdf?) {
    if (this.sortField && this.sortOrder) {
      this.sortField = this.sortField.indexOf('Currency')
        ? this.sortField.replace('Currency', '')
        : this.sortField
      let isNumber = this.dataNumbers.find(element => element == this.sortField) ? true : false
      if (isNumber) {
        this.filteredTable = this.filteredTable
          .slice()
          .sort((a, b) =>
            this.sortOrder == 'ascend'
              ? a[this.sortField] - b[this.sortField]
              : b[this.sortField] - a[this.sortField],
          )
      } else {
        this.filteredTable = this.filteredTable
          .slice()
          .sort((a, b) =>
            this.sortOrder == 'ascend'
              ? a[this.sortField].localeCompare(b[this.sortField])
              : b[this.sortField].localeCompare(a[this.sortField]),
          )
      }
    }
    this.loadingJson = true
    this.JsonData = ''
    if (this.tabSelected === '1') {
      this.report
        .getReportWageringBalanceSummaryOverall({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.data.total
            this.JsonTable = data.data.data.map(v => {
              // if data retrieved is object, return to 0
              v.BEGINNING_BALANCE =
                typeof v.BEGINNING_BALANCE !== 'object' ? v.BEGINNING_BALANCE : 0
              v.CREDIT = typeof v.CREDIT !== 'object' ? v.CREDIT : 0
              v.DEBIT = typeof v.DEBIT !== 'object' ? v.DEBIT : 0
              v.ENDING_BALANCE = typeof v.ENDING_BALANCE !== 'object' ? v.ENDING_BALANCE : 0
              v.SOURCE_OF_BALANCE =
                typeof v.SOURCE_OF_BALANCE !== 'object' ? v.SOURCE_OF_BALANCE : ''
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.BEGINNING_BALANCE = this.misc.transformCurrency(v.BEGINNING_BALANCE)
              v.CREDIT = this.misc.transformCurrency(v.CREDIT)
              v.DEBIT = this.misc.transformCurrency(v.DEBIT)
              v.ENDING_BALANCE = this.misc.transformCurrency(v.ENDING_BALANCE)
              v.TRANSACTION_DATE = moment(v.TRANSACTION_DATE).format('YYYY-MM-DD hh:mm:ss A')
              return v
            })
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.wageringBalanceSummaryOverall.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.wageringBalanceSummaryOverall.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '2') {
      this.report
        .getReportWageringDetailedReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.data.total
            this.JsonTable = data.data.data.map(v => {
              // if data retrieved is object, return to 0
              v.ACCOUNT_NUMBER = typeof v.ACCOUNT_NUMBER !== 'object' ? v.ACCOUNT_NUMBER : ''
              v.FIRST_NAME = typeof v.FIRST_NAME !== 'object' ? v.FIRST_NAME : ''
              v.LAST_NAME = typeof v.LAST_NAME !== 'object' ? v.LAST_NAME : ''
              v.BEGINNING_BALANCE =
                typeof v.BEGINNING_BALANCE !== 'object' ? v.BEGINNING_BALANCE : 0
              v.TRANSACTION_TIMESTAMP =
                typeof v.TRANSACTION_TIMESTAMP !== 'object' ? v.TRANSACTION_TIMESTAMP : ''
              v.PAYMENT_METHOD = typeof v.PAYMENT_METHOD !== 'object' ? v.PAYMENT_METHOD : ''
              v.GAMING_AREA = typeof v.GAMING_AREA !== 'object' ? v.GAMING_AREA : ''
              v.INITIATED_BY = typeof v.INITIATED_BY !== 'object' ? v.INITIATED_BY : ''
              v.TOTAL_CREDIT = typeof v.TOTAL_CREDIT !== 'object' ? v.TOTAL_CREDIT : 0
              v.TOTAL_DEBIT = typeof v.TOTAL_DEBIT !== 'object' ? v.TOTAL_DEBIT : 0
              v.ENDING_BALANCE = typeof v.ENDING_BALANCE !== 'object' ? v.ENDING_BALANCE : 0

              v.BEGINNING_BALANCE = this.misc.transformCurrency(v.BEGINNING_BALANCE)
              v.TOTAL_CREDIT = this.misc.transformCurrency(v.TOTAL_CREDIT)
              v.TOTAL_DEBIT = this.misc.transformCurrency(v.TOTAL_DEBIT)
              v.ENDING_BALANCE = this.misc.transformCurrency(v.ENDING_BALANCE)
              v.TRANSACTION_TIMESTAMP = moment(v.TRANSACTION_TIMESTAMP).format(
                'YYYY-MM-DD hh:mm:ss A',
              )
              return v
            })
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.wageringDetailedReport.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.wageringDetailedReport.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '4') {
      this.report
        .getReportFeeActivity({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.accountingdate = moment(v.accountingdate).format('YYYY-MM-DD')
              v.Date = v.Date ? moment(v.Date).format('YYYY-MM-DD hh:mm:ss A') : ''
              v.FeeAmountCurrency = this.misc.transformCurrency(v.FeeAmount)
              v.BaseAmountCurrency = this.misc.transformCurrency(v.BaseAmount)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.playerFees.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.playerFees.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '3') {
      this.report
        .getReportPaymentActivity({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            api: this.selectedStat,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.accountingdate = moment(v.accountingdate).format('YYYY-MM-DD')
              v.datecreated = v.datecreated
                ? moment(v.datecreated).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.datemodified = v.datemodified
                ? moment(v.datemodified).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.debitCurrency = this.misc.transformCurrency(v.debit)
              v.creditCurrency = this.misc.transformCurrency(v.credit)
              v.status = v.STATUS ? v.STATUS : v.status
              return v
            })
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.payments.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.payments.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })

            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '6') {
      this.downloading = false
      this.JsonFields = this.playerFees.map(a => {
        return a.title
      })
      this.filtered_programFees.forEach(element => {
        element.BaseAmount = this.currencyPipe.transform(
          element.BaseAmount,
          'USD',
          'symbol',
          '1.2-2',
        )
        element.FeeAmountCurrency = this.misc.transformCurrency(element.FeeAmount)

        this.JsonData += this.playerFees.map(a => {
          return element[a.dataIndex]
        })
        this.JsonData += '\n'
      })

      this.JsonTable = this.filtered_programFees
      this.printCSV(title, pdf)
    } else if (this.tabSelected === '5') {
      this.downloading = false
      this.JsonFields = this.scoringFees.map(a => {
        return a.title
      })
      this.filtered_scoringFees.forEach(element => {
        this.JsonData += this.scoringFees.map(a => {
          return element[a.dataIndex]
        })
        this.JsonData += '\n'
      })
      this.JsonTable = this.filtered_scoringFees
      this.printCSV(title, pdf)
    } else if (this.tabSelected === '8') {
      this.report
        .getReportCWAEnableDisable({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.DateModified = v.DateModified
                ? moment(v.DateModified).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.cwaEnableDisable.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.cwaEnableDisable.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '9') {
      this.report
        .getReportLimitAdjustment({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.DateModified = v.DateModified
                ? moment(v.DateModified).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.Limit = this.misc.transformCurrency(v.Limit)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.limitAdjustment.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.limitAdjustment.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '10') {
      this.report
        .getPatronCwaDetails({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.CalendarDate = v.CalendarDate
                ? moment(v.CalendarDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.GamingDate = v.GamingDate ? moment(v.GamingDate).format('YYYY-MM-DD') : ''
              v.OpeningBalance = this.misc.transformCurrency(v.OpeningBalance)
              v.Deposit = this.misc.transformCurrency(v.Deposit)
              v.WATin = this.misc.transformCurrency(v.WATin)
              v.WATout = this.misc.transformCurrency(v.WATout)
              v.WATwin = this.misc.transformCurrency(v.WATwin)
              v.Withdrawal = this.misc.transformCurrency(v.Withdrawal)
              v.Adjustment = this.misc.transformCurrency(v.Adjustment)
              v.EndingBalance = this.misc.transformCurrency(v.EndingBalance)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.patronCwa.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.patronCwa.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '11') {
      this.report
        .getActivitySummary({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.CalendarDate = v.CalendarDate
                ? moment(v.CalendarDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.GamingDate = v.GamingDate
                ? moment(v.GamingDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.MTWithdrawal = this.misc.transformCurrency(v.MTWithdrawal)
              v.MTWithdrawalExt = this.misc.transformCurrency(v.MTWithdrawalExt)
              v.Pending = this.misc.transformCurrency(v.Pending)
              v.MTWithdrawalfromExtCancelled = this.misc.transformCurrency(
                v.MTWithdrawalfromExtCancelled,
              )
              v.CWAMTPayment = this.misc.transformCurrency(v.CWAMTPayment)
              v.CashMtPayment = this.misc.transformCurrency(v.CashMtPayment)
              v.MTFee = this.misc.transformCurrency(v.MTFee)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.activitySummary.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.activitySummary.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '12') {
      this.report
        .getReportHistory({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.DateModified = v.DateModified
                ? moment(v.DateModified).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.OldUsedAmount = this.misc.transformCurrency(v.OldUsedAmount)
              v.Amount = this.misc.transformCurrency(v.Amount)
              v.Line = this.misc.transformCurrency(v.Line)
              v.NewPermanentCreditLine = this.misc.transformCurrency(v.NewPermanentCreditLine)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.historyReport.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.historyReport.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '13') {
      this.report
        .getReportFee({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.CalendarDate = v.CalendarDate
                ? moment(v.CalendarDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.GamingDate = v.GamingDate ? moment(v.GamingDate).format('YYYY-MM-DD') : ''
              v.Fee = this.misc.transformCurrency(v.Fee)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.feeReport.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.feeReport.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '15') {
      this.report
        .getReportCwaDetail({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.GamingDate = v.GamingDate
                ? moment(v.GamingDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.CalendarDateTime = v.CalendarDateTime
                ? moment(v.CalendarDateTime).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.Credit = this.misc.transformCurrency(v.Credit)
              v.Debit = this.misc.transformCurrency(v.Debit)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.cwaDetail.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.cwaDetail.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '16') {
      this.report
        .getReportCwaAdjustment({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.GamingDate = v.GamingDate
                ? moment(v.GamingDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.CreateDate = v.CreateDate
                ? moment(v.CreateDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.Adjustment = this.misc.transformCurrency(v.Adjustment)
              v.Reason = v.Reason.replace(/,/g, '').replace(/\n/g, '')
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.cwaAdjustment.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.cwaAdjustment.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '17') {
      this.report
        .getReportMTSummary({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.ModifiedDate = v.ModifiedDate
                ? moment(v.ModifiedDate).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.AcceptedLine = this.misc.transformCurrency(v.AcceptedLine)
              v.Balance = this.misc.transformCurrency(v.Balance)
              v.AvailableLine = this.misc.transformCurrency(v.AvailableLine)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.mtSummary.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.mtSummary.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '18') {
      this.report
        .getReportUnderwriting({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.CREDIT_FACTOR_CREATE_DATE = v.CREDIT_FACTOR_CREATE_DATE
                ? moment(v.CREDIT_FACTOR_CREATE_DATE).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.CREDIT_FACTOR_UPDATE_DATE = v.CREDIT_FACTOR_UPDATE_DATE
                ? moment(v.CREDIT_FACTOR_UPDATE_DATE).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.LINE_OFFER = this.misc.transformCurrency(v.LINE_OFFER)
              v.LINE_ACCEPTED = this.misc.transformCurrency(v.LINE_ACCEPTED)
              v.MONTHLY_INCOME = this.misc.transformCurrency(v.MONTHLY_INCOME)
              v.THEO = v.THEO ? parseFloat(v.THEO).toFixed(2) : ''
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.underwriting.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.underwriting.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '19') {
      let overall = this.progManagementFeesDataSum[0]
      this.JsonTable = this.filtered_progManagementFees.map(v => {
        v['dma'] = this.misc.transformCurrency(v['DAILY MAXIMUM ADVANCED'])
        v['pmfe'] = this.misc.transformCurrency(v['PMF EARNED'])
        v['pmfd'] = this.misc.transformCurrency(v['PMF DUE'])
        v['pmfu'] = this.misc.transformCurrency(v['PMF UNBILLED'])
        return v
      })
      this.loadingJson = false
      this.downloading = false
      this.overallPMF = 'Total, Daily Maximum Advance, PMF Earned, PMF Due, PMF Unbilled \n'
      this.overallPMF +=
        ',' +
        this.misc.transformCurrency(overall.TOTAL_DMA) +
        ',' +
        this.misc.transformCurrency(overall.TOTAL_EARN) +
        ',' +
        this.misc.transformCurrency(overall.TOTAL_DUE) +
        ',' +
        this.misc.transformCurrency(overall.TOTAL_UNBILLED)

      this.JsonFields = this.pmfCol.map(a => {
        return a.title
      })
      this.JsonTable.forEach(element => {
        this.JsonData += this.pmfCol.map(a => {
          return element[a.dataCsv]
        })
        this.JsonData += '\n'
      })
      this.printCSV(title)
    } else if (this.tabSelected === '21') {
      this.report
        .getReportPSR({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            no_pentest: true,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.DateAccepted = v.DateAccepted
                ? moment(v.DateAccepted).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.MarkerLimit = this.misc.transformCurrency(v.MarkerLimit)
              v.MinimumDueAmount = this.misc.transformCurrency(v.MinimumDueAmount)
              v.OutstandingBalance = this.misc.transformCurrency(v.OutstandingBalance)
              v.Surplus = this.misc.transformCurrency(v.Surplus)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.JsonFields = this.psrCol.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.psrCol.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '22') {
      this.report
        .getReportSettlement({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.TRANSACTION_TIMESTAMP = v.TRANSACTION_TIMESTAMP
                ? moment(v.TRANSACTION_TIMESTAMP).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.TRANSACTION_AMOUNT = this.misc.transformCurrency(v.TRANSACTION_AMOUNT)

              return v
            })
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.reportSettlement.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.reportSettlement.map(a => {
                return element[a.dataIndex]
              })
              this.JsonData += '\n'
            })
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else {
      this.loadingJson = false
      this.downloading = false
    }
    this.report_title = title
  }
  overallPMF: any
  JsonToCSV(title, pdf?) {
    this.downloading = true
    this.setOptions()
    this.setJson(title, pdf)
  }
  printCSV(title, pdf?) {
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''
    const cols = this.JsonFields.length - 2
    const comma = ','

    var csvStr = ''
    csvStr +=
      moment(this.today).format('YYYY-MM-DD hh:mm A') +
      comma.repeat(cols) +
      this.metadata.title +
      this.version
    csvStr += '\n\n'
    csvStr += title + '\n\n'
    if (start && end) {
      this.dateHeader = 'From ' + start + ' To ' + end + '\n'
      csvStr += this.dateHeader
    }

    if (this.tabSelected == 7) {
      const date = this.agingDate ? moment(this.agingDate).format('YYYY-MM-DD') : ''
      this.dateHeader = `As of ` + date
      csvStr += this.dateHeader + '\n'
    } else if (this.tabSelected == 19) {
      csvStr += this.overallPMF + '\n\n'
    }
    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)

    // if (this.report_total) {
    //   csvStr += '\n\n Total : \n'
    //   this.tot_arr.forEach(t => {
    //     csvStr += t['name'] + ',' + this.misc.transformCurrency(this.report_total[t['code']]) + '\n'
    //   })
    // }
    this.report_data = this.JsonTable
    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = title + '.csv'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.report_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; margin: 0; } }`
          document.head.appendChild(style)
          document.getElementById('printPDF').click()
        }
      }, 500)
    }
  }
  agingColumn: any = []
  agingOverviewTbl: any = []
  agingCurrency: any = []
  agingSub: any = []
  agingFHeader: any = []
  JsonToCSVAging(pdf?) {
    let h1others = ['AVAILABLE', 'DUE', 'CURRENT']
    const h1weekly = ['1_7', '8_14', '15_21', '22_28', 'THAN_28']
    const h1monthly = ['1_30', '31_60', '61_90', '91_120', 'THAN_120']
    const h1origination = ['1_30', '31_60', '61_90', '91_180', 'THAN_180']
    const selected_by =
      this.agingBy == 'm' ? h1monthly : this.agingBy == 'w' ? h1weekly : h1origination
    this.selectedCols = selected_by
    // if (this.agingBy == 'o') h1others = h1others.filter(item => item !== 'CURRENT')
    const currencies = h1others.concat(selected_by)

    const subs = ['TotalAmount', 'TotalCount', 'TotalAmountPercentage', 'TotalCountPercentage']
    const col1 = ['', 'Player Count', 'Delinquency Rate $', 'Delinquency Rate Count']

    const h2others = ['PLAYER CARD', 'FIRST NAME', 'LAST NAME']
    const h2weekly = ['1-7', '8-14', '15-21', '22-28', '> 28']
    const h2monthly = ['1-30', '31-60', '61-90', '91-120', '> 120']
    const h2origination = ['1-30', '31-60', '61-90', '91-180', '> 180']
    const selected_by2 =
      this.agingBy == 'm' ? h2monthly : this.agingBy == 'w' ? h2weekly : h2origination
    let h3others = ['AVAILABLE', 'TOTAL_DUE_AMOUNT', 'CURRENT']
    // if (this.agingBy == 'o') h3others = h3others.filter(item => item !== 'CURRENT')

    const currencies2 = h3others.concat(selected_by2)
    if (this.sortField && this.sortOrder) {
      this.sortField = this.sortField.indexOf('_C')
        ? this.sortField.replace('_C', '')
        : this.sortField

      const newdataNumbers = this.dataNumbers.concat(currencies2)
      let isNumber = newdataNumbers.find(element => element == this.sortField) ? true : false
      if (isNumber) {
        this.filtered_aging_data = this.filtered_aging_data
          .slice()
          .sort((a, b) =>
            this.sortOrder == 'ascend'
              ? a[this.sortField] - b[this.sortField]
              : b[this.sortField] - a[this.sortField],
          )
      } else {
        this.filtered_aging_data = this.filtered_aging_data
          .slice()
          .sort((a, b) =>
            this.sortOrder == 'ascend'
              ? a[this.sortField].localeCompare(b[this.sortField])
              : b[this.sortField].localeCompare(a[this.sortField]),
          )
      }
    }
    this.agingColumn = col1
    this.agingCurrency = currencies
    this.agingSub = subs
    this.JsonData = ''
    let display
    col1.map((s, i) => {
      this.JsonData += (s != undefined ? s : '') + ','
      display = s != undefined ? s : ' '
      currencies.map((c, d) => {
        let data =
          this.aging_overview[subs[i]][`TOTAL_${c}`] != undefined &&
          this.aging_overview[subs[i]][`TOTAL_${c}`] != ''
            ? this.aging_overview[subs[i]][`TOTAL_${c}`]
            : 0
        data = i == 0 ? this.misc.transformCurrency(data) : data
        let space = d == 0 ? ',,' : ''

        data += data >= 0 ? (i == 2 || i == 3 ? '%' : '') : ''
        this.JsonData += space + (data ? data : '') + ','
      })
      this.JsonData += '\n'
    })
    this.JsonData += '\n'
    this.agingCol.forEach(c => {
      if (c.title !== 'Detail - CSV') this.JsonData += c.title + ','
    })

    this.JsonData += '\n'
    this.filtered_aging_data.forEach(element => {
      h2others.map(h => {
        this.JsonData += element[h] + ','
      })
      currencies2.map(h => {
        this.JsonData += (element[`${h}_C`] ? element[`${h}_C`].replace(/,/g, '') : '') + ','
      })
      this.JsonData += '\n'
    })
    const fheader = []
    this.agingHeader.map(a => {
      fheader.push(a.replace('-', ' to '))
    })
    this.agingFHeader = fheader

    this.report_title = 'Aging Report'
    this.report_fields = this.agingCol
    this.report_fields = this.report_fields.filter(x => x.title !== 'Detail - CSV')
    this.report_data = this.filtered_aging_data
    this.report_total = null
    const date = this.agingDate ? moment(this.agingDate).format('YYYY-MM-DD') : ''
    const comma = ','
    var csvStr = ''
    const cols = this.report_fields.length - 2
    csvStr +=
      moment(this.today).format('YYYY-MM-DD hh:mm A') +
      comma.repeat(cols) +
      this.metadata.title +
      this.version

    csvStr += '\n\n'
    csvStr += this.report_title + '\n\n'
    csvStr += 'Overview, As of ' + date + ' \n' + fheader.join(',') + '\n'
    this.dateHeader = 'Overview, As of ' + date
    csvStr += this.JsonData
    if (csvStr != '') {
      csvStr = csvStr.substring(0, csvStr.length - 1)
    }

    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = this.report_title + '.csv'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.report_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; } }`
          document.head.appendChild(style)
          document.getElementById('printPDF').click()
        }
      }, 500)
    }
  }

  sortField: any
  sortOrder: any

  onQueryParamsChange(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField = sortField
    this.sortOrder = sortOrder
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    this.changeTab(this.tabSelected)
  }
  onQueryParamsChangeSettlement(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField = sortField
    this.sortOrder = sortOrder
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    this.changeTab(this.tabSelected)
  }
  onQueryParamsChangePayments(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField = sortField
    this.sortOrder = sortOrder
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    this.filtered_payments = []
    this.changePaymentTab(this.selectedStat)
  }
  agingDetails(id?, pdf?) {
    const date = this.agingDate ? moment(this.agingDate).format('YYYY-MM-DD') : ''
    this.downloading = true
    // this.pageTotal = null
    this.report
      .getAgingPlayerDetails({
        date: date,
        id: id,
        type: this.agingBy,
      })
      .subscribe(
        async (data: any) => {
          const data1 = data.Data
          this.JsonData = ''
          this.JsonTable = data1.map(v => {
            v['ACCOUNTING DATE'] = moment(v['ACCOUNTING DATE']).format('YYYY-MM-DD')
            v['GAMING DATE'] = moment(v['GAMING DATE']).format('YYYY-MM-DD hh:mm:ss A')
            v['AMOUNT'] = this.misc.transformCurrency(v['AMOUNT'])
            v['OUTSTANDING BALANCE'] = this.misc.transformCurrency(v['OUTSTANDING BALANCE'])
            return v
          })
          this.report_total = data.Totaldata
          this.loadingJson = false
          this.downloading = false

          this.JsonFields = [
            // 'Property Id',
            // 'Property Name',
            'Player Card Number',
            'First Name',
            'Last Name',
            'Kind',
            'Gaming Date',
            'Accounting Date',
            'Age Bucket',
            'Amount',
            'Balance',
          ]
          this.JsonTable.forEach(element => {
            this.JsonData += this.agingDetailsPDF.map(a => {
              return element[a.dataIndex]
            })
            this.JsonData += '\n'
          })
          this.report_fields = this.agingDetailsPDF
          this.report_title = `Aging Details${id ? id : ''}`

          this.printCSV(this.report_title, pdf)
        },
        err => {
          this.notification.warning('Download Failed', `Please try again.`)
          this.downloading = false
        },
      )
  }
  getReportLimitAdjustment() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportLimitAdjustment({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportLimitAdjustment)).subscribe(state => {
      const dataList = state.ReportLimitAdjustment
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.limitAdjustmentData = dataList.data
          this.filtered_limitAdjustment = this.limitAdjustmentData
        }
      }, 250)
    })
  }
  getReportFee() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportFee({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportFee)).subscribe(state => {
      const dataList = state.ReportFee
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.feeData = dataList.data
          this.filtered_feeReport = this.feeData
        }
      }, 250)
    })
  }
  getReportMTSummary() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportMTSummary({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportMTSummary)).subscribe(state => {
      const dataList = state.MTSummary
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.mtSummaryData = dataList.data
          this.filtered_mtSummary = this.mtSummaryData
        }
      }, 250)
    })
  }
  getUnderwritingReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportUnderwriting({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getUnderwritingReport)).subscribe(state => {
      const dataList = state.Underwriting
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.underwritingData = dataList.data
          this.filtered_underwriting = this.underwritingData
        }
      }, 250)
    })
  }
  getCwaDetail() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCwaDetail({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportCwaDetail)).subscribe(state => {
      const dataList = state.ReportCwaDetail
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.CwaDetailData = dataList.data
          this.filtered_cwaDetail = this.CwaDetailData
        }
      }, 250)
    })
  }
  getCwaAdjustment() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCwaAdjustment({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportCwaAdjustment)).subscribe(state => {
      const dataList = state.ReportCwaAdjustment
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.CwaAdjustmentData = dataList.data
          this.filtered_cwaAdjustment = this.CwaAdjustmentData
        }
      }, 250)
    })
  }
  getPatronCwaDetails() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPatronCwaDetails({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportPatronCwaDetails)).subscribe(state => {
      const dataList = state.ReportPatronCwaDetails
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.patronCwaDetailsData = dataList.data
          this.filtered_patronCwaDetails = this.patronCwaDetailsData
        }
      }, 250)
    })
  }
  checkPayment: any = {}
  togglePaymentModal(paymentModal, paymentModalCheck, data?) {
    this.checkPayment = {}
    this.paymentModal = paymentModal
    this.paymentModalCheck = paymentModalCheck
    if (data) {
      this.checkPayment = data
      this.checkPayment.amount = this.misc.transformCurrency(data.debit, true)
      this.checkPayment.stat = data.STATUS ? data.STATUS : data.status
    }
  }

  returnCheck() {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Confirm',
      nzContent: `Are you sure you want to return this check?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.report
          .returnCheck({
            PlayerCardNumber: this.checkPayment.playercardnumber.toString(),
            TransactionId: this.checkPayment.transaction_id,
            Description: this.checkPayment.description,
          })
          .subscribe(
            async (data: any) => {
              this.notification.success('Success', data.message)
              this.paymentModal = false
              this.changePaymentTab(this.selectedStat)
            },
            err => {
              this.notification.error('Error', err.error.message ? err.error.message : err.error)
            },
          )
      },
      nzOnCancel: () => {},
    })
  }

  processCheck() {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Confirm',
      nzContent: `Are you sure you want to process this check?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.report
          .processCheck(this.checkPayment.playercardnumber, {
            TransactionId: this.checkPayment.transaction_id,
            description: this.checkPayment.description,
            method: 'check',
            amount: parseFloat(this.checkPayment.amount),
          })
          .subscribe(
            async (data: any) => {
              this.notification.success('Success', data.message)
              this.paymentModal = false
              this.changePaymentTab(this.selectedStat)
            },
            err => {
              this.notification.error('Error', err.error.message ? err.error.message : err.error)
            },
          )
      },
      nzOnCancel: () => {},
    })
  }

  validateAmount(event) {
    if (event.target.value.charAt(0) == '0' && event.target.value.length >= 5) {
      event.target.value = event.target.value.slice(1)
    }

    if (event.target.value != '' && event.target.value != '.') {
      let value = event.target.value.replace('.', '')
      let length = value.length
      let decimal = value.slice(-2)
      let whole = value.substring(0, length - 2).replace(/,/gi, '')

      whole = whole.split(/(?=(?:\d{3})+$)/).join(',')
      this.paymentForm.whole = whole.replace(/,/gi, '')
      this.paymentForm.decimal = decimal
      this.paymentForm.amount = whole + '.' + decimal
    }
    if (event.target.value == '' || event.target.value == '.' || event.target.value == '0.0') {
      this.paymentForm.amount = '0.00'
    } else if (event.target.value.length == 3) {
      this.paymentForm.amount = '0' + this.paymentForm.amount
    }
  }
  progManagementFeesDataSum = []
  getProgManagementFees() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ProgramManagementFees({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )

    this.store.pipe(select(Reducers.getProgManagementFeesReport)).subscribe(state => {
      const dataList = state.ProgramManagementFees

      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          this.progManagementFeesData = dataList.Data
          this.progManagementFeesDataSum[0] = dataList.Summary
          this.filtered_progManagementFees = this.progManagementFeesData
        }
      }, 250)
    })
  }

  filterTablePMF() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: this.filterBy.length > 0 ? this.filterBy : this.defFilterBy,
      }

      this.filtered_progManagementFees = this.progManagementFeesData
      const lists = this.filtered_progManagementFees
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_progManagementFees = this.filteredTable
    } else {
      this.getProgManagementFees()
    }
  }

  getActivitySummary() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ActivitySummary({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getActivitySummary)).subscribe(state => {
      const dataList = state.ActivitySummary
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.activitySummaryData = dataList.data
          this.filtered_activitySummary = this.activitySummaryData
        }
      }, 250)
    })
  }
  getReportHistory() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportHistory({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportHistory)).subscribe(state => {
      const dataList = state.ReportHistory
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.historyData = dataList.data
          this.filtered_history = this.historyData
        }
      }, 250)
    })
  }
  getPatronLiability() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.PatronLiability({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getPatronLiability)).subscribe(state => {
      const dataList = state.PatronLiability
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.patronLiabilityData = dataList.data
          this.filtered_patronLiability = this.patronLiabilityData
        }
      }, 250)
    })
  }
  getReportPSR() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPSR({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
      }),
    )
    this.store.pipe(select(Reducers.getReportPSR)).subscribe(state => {
      const dataList = state.ReportPSR
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.psrData = dataList.data
          this.filtered_psr = this.psrData
        }
      }, 250)
    })
  }
}

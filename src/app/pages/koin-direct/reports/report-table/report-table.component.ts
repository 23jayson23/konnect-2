import { CurrencyPipe } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { NzModalService } from 'ng-zorro-antd/modal'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { MiscFunctions } from 'src/app/misc'
import { BreadCrumbService } from 'src/app/services/breadcrumb'
import { ConfigService } from 'src/app/services/config.service'
import { ReportDate } from 'src/app/services/date.service'
import { Permission } from 'src/app/services/permission/index'
import { reportService } from 'src/app/services/report'
import { settingsService } from 'src/app/services/settings'
import * as Reducers from 'src/app/store/reducers'
import * as ReportActions from 'src/app/store/report/actions'

@Component({
  selector: 'app-report-table',
  templateUrl: './report-table.component.html',
  styleUrls: ['./report-table.component.scss'],
  template: '<p>The military time is: {{ militaryTime }}</p>',
})
export class ReportTableComponent implements OnInit {
  metadata: any = {}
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
    public reportDate: ReportDate,
    public settingService: settingsService,
    private breadcrumbService: BreadCrumbService,
  ) {
    this.metadata = this.config.getMetadataConfig()
  }

  CurrentDateTime: string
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
  dateSet: any = ''
  feeData: any = []
  mtSummaryData: any = []
  underwritingData: any = []
  limitAdjustmentData: any = []
  exesrow = false
  dateRangeCheck: any = false
  defaultOpenValueStart = new Date(0, 0, 0, 0, 0, 0)
  defaultOpenValueEnd = new Date(0, 0, 0, 23, 59, 59)
  patronCwaDetailsData: any = []

  filtered_wageringBalanceSummaryOverall: any = []
  filtered_wageringDetailedReport: any = []
  filtered_playerActivityReport: any = []
  filtered_wageringBalanceSummaryAccount: any = []
  filtered_playerAccountSummary: any = []
  filtered_playerAccountDetailed: any = []
  filtered_liability: any = []
  filtered_liabilityNew: any = []
  filtered_liabilitySummary: any = []
  filtered_CSD: any = []
  filtered_SA: any = []
  filtered_WATDetail: any = []
  filtered_WATSummaryGaming: any = []
  filtered_WATSummaryOverall: any = []
  filtered_UserAccessLogs: any = []
  filtered_EL: any = []
  filtered_watInRecon: any = []
  filtered_watOutRecon: any = []
  filtered_failedTransactions: any = []
  filtered_SystemErrors: any = []
  filtered_Audit_Trail_Report: any = []
  filtered_CME: any = []
  filtered_CashierTransaction: any = []
  filtered_LimitActivityReport: any = []
  filtered_CashierSummary_Overall: any = []
  filtered_newCSRNewData: any = []
  filtered_latest_data: any = []
  filtered_PSCR: any = []
  filtered_patronInfo: any = []
  filtered_transactionSession: any = []
  filtered_ExceededDailyTransfer: any = []
  filtered_CashierAdjustmentReport: any = []
  filtered_TransactionActivityReport: any = []
  filtered_FeeReport: any = []
  overallusedata: any = []
  newJsonTable: any = []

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
  grand_total: any = {}
  grand_total_display: any = {}
  report_id: string = ''
  selected_day: any = ''

  startDateExport: any = ''
  endDateExport: any = ''
  selectedDayExport: any = ''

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

  tabsWithPermissions = []
  subTabsWithPermissions = []

  wageringBalanceSummaryOverall = [
    {
      title: 'Source of Balance',
      dataIndex: 'SOURCE_OF_BALANCE',
      class: 'text-center',
      sortFn: (a, b) => a.SOURCE_OF_BALANCE.localeCompare(b.SOURCE_OF_BALANCE),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      class: 'text-center',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
    },
    {
      title: 'Credit',
      dataIndex: 'CREDIT',
      className: 'amount',
      sortFn: (a, b) => a.CREDIT - b.CREDIT,
      class: 'text-center',
    },
    {
      title: 'Debit',
      dataIndex: 'DEBIT',
      className: 'amount',
      sortFn: (a, b) => a.DEBIT - b.DEBIT,
      class: 'text-center',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.ENDING_BALANCE - b.ENDING_BALANCE,
      class: 'text-center',
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
  ]
  PlayerSessionFilter = [
    {
      title: 'Account ID',
      class: 'text-center',
      dataIndex: 'accountId',
    },
    {
      title: 'Player First Name',
      class: 'text-center',
      dataIndex: 'firstName',
    },
    {
      title: 'Player Last Name',
      class: 'text-center',
      dataIndex: 'lastName',
    },
  ]
  wageringDetailedReport = [
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Beginnning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
      class: 'text-center',
    },
    {
      title: 'Debit',
      dataIndex: 'DEBIT',
      className: 'amount',
      sortFn: (a, b) => a.DEBIT - b.DEBIT,
      class: 'text-center',
    },
    {
      title: 'Credit',
      dataIndex: 'CREDIT',
      className: 'amount',
      sortFn: (a, b) => a.CREDIT - b.CREDIT,
      class: 'text-center',
    },
    {
      title: 'Total Debit',
      dataIndex: 'TOTAL_DEBIT',
      className: 'amount',
      sortFn: (a, b) => a.TOTAL_DEBIT - b.TOTAL_DEBIT,
      class: 'text-center',
    },
    {
      title: 'Total Credit',
      dataIndex: 'TOTAL_CREDIT',
      className: 'amount',
      sortFn: (a, b) => a.TOTAL_CREDIT - b.TOTAL_CREDIT,
      class: 'text-center',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.ENDING_BALANCE - b.ENDING_BALANCE,
      class: 'text-center',
    },
    {
      title: 'Gaming Area',
      dataIndex: 'GAMING_AREA',
      class: 'text-center',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.GAMING_AREA),
    },
    {
      title: 'Payment Method',
      dataIndex: 'PAYMENT_METHOD',
      class: 'text-center',
      sortFn: (a, b) => a.PAYMENT_METHOD.localeCompare(b.PAYMENT_METHOD),
    },
    {
      title: 'Initiated By',
      dataIndex: 'INITIATED_BY',
      class: 'text-center',
      sortFn: (a, b) => a.INITIATED_BY.localeCompare(b.INITIATED_BY),
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_TIMESTAMP',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_TIMESTAMP).getTime() - new Date(b.TRANSACTION_TIMESTAMP).getTime(),
    },
  ]
  wageringBalanceSummaryAccount = [
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localeCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      class: 'text-center',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
    },
    {
      title: 'Cash In',
      dataIndex: 'CASH_IN',
      className: 'amount',
      sortFn: (a, b) => a.CASH_IN - b.CASH_IN,
      class: 'text-center',
    },
    {
      title: 'Cash Out',
      dataIndex: 'CASH_OUT',
      className: 'amount',
      sortFn: (a, b) => a.CASH_OUT - b.CASH_OUT,
      class: 'text-center',
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.ENDING_BALANCE - b.ENDING_BALANCE,
      class: 'text-center',
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
  ]
  playerStatusChange = [
    {
      title: 'Player ID',
      dataIndex: 'playerId',
      class: 'text-center',
      sortFn: (a, b) => a.playerId.localeCompare(b.playerId),
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Previous Player Status',
      dataIndex: 'prevStatus',
      class: 'text-center',
      sortFn: (a, b) => a.prevStatus.localeCompare(b.prevStatus),
    },
    {
      title: 'New Player Status',
      dataIndex: 'newStatus',
      class: 'text-center',
      sortFn: (a, b) => a.newStatus.localeCompare(b.newStatus),
    },
    {
      title: 'Type of Change',
      dataIndex: 'changeType',
      class: 'text-center',
      sortFn: (a, b) => a.changeType.localeCompare(b.changeType),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => a.timeStamp.localeCompare(b.timeStamp),
    },
    {
      title: 'Updated by',
      dataIndex: 'updateBy',
      class: 'text-center',
      sortFn: (a, b) => a.updateBy.localeCompare(b.updateBy),
    },
  ]

  AuditTrailReport = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortFn: (a, b) => a.transactionType - b.transactionType,
    },
    {
      title: 'Transaction Status',
      dataIndex: 'transactionStatus',
      class: 'text-center',
      sortFn: (a, b) => a.transactionStatus.localeCompare(b.transactionStatus),
    },
    {
      title: 'Failed Transaction/Description',
      dataIndex: 'failedDescription',
      class: 'text-center',
      sortFn: (a, b) => a.failedDescription.localeCompare(b.failedDescription),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      class: 'text-center',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
    {
      title: 'Adjustment Date',
      dataIndex: 'adjustmentDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.adjustmentDateTime.localeCompare(b.adjustmentDateTime),
    },
    {
      title: 'Transaction Date and Time ',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Cashier ID',
      dataIndex: 'cashierId',
      class: 'text-center',
      sortFn: (a, b) => a.cashierId - b.cashierId,
    },
    {
      title: 'Source',
      dataIndex: 'sourceType',
      sortFn: (a, b) => a.sourceType - b.sourceType,
      class: 'text-center',
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'deviceId',
      className: 'amount',
      sortFn: (a, b) => a.deviceId - b.deviceId,
      class: 'text-center',
    },
    {
      title: 'Adjustment Note',
      dataIndex: 'adjustmentNote',
      class: 'text-center',
      sortFn: (a, b) => a.adjustmentNote.localeCompare(b.adjustmentNote),
    },
    {
      title: 'Previous Transaction Value',
      dataIndex: 'prevTransactionValue',
      class: 'text-center',
      sortFn: (a, b) => a.prevTransactionValue.localeCompare(b.prevTransactionValue),
    },
    {
      title: 'Adjustment Transaction Value',
      dataIndex: 'adjustedTransactionValue',
      class: 'text-center',
      sortFn: (a, b) => a.adjustedTransactionValue.localeCompare(b.adjustedTransactionValue),
    },
    {
      title: 'Final Transaction Value',
      dataIndex: 'finalTransactionValue',
      class: 'text-center',
      sortFn: (a, b) => a.finalTransactionValue.localeCompare(b.finalTransactionValue),
    },
  ]
  playerAccountSummary = [
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localeCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'BEGINNING_BALANCE',
      class: 'text-center',
      sortFn: (a, b) => a.BEGINNING_BALANCE - b.BEGINNING_BALANCE,
    },
    {
      title: 'Ending Balance',
      dataIndex: 'ENDING_BALANCE',
      className: 'amount',
      sortFn: (a, b) => a.ENDING_BALANCE - b.ENDING_BALANCE,
      class: 'text-center',
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
    {
      title: 'Funding Source',
      dataIndex: 'FUNDING_SOURCE',
      class: 'text-center',
      sortFn: (a, b) => a.FUNDING_SOURCE.localeCompare(b.FUNDING_SOURCE),
    },
  ]
  playerAccountDetailed = [
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localeCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Gaming Machine Number',
      dataIndex: 'GAMING_MACHINE_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.GAMING_MACHINE_NUMBER.localeCompare(b.GAMING_MACHINE_NUMBER),
    },
    {
      title: 'Amount',
      dataIndex: 'AMOUNT',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.AMOUNT - b.AMOUNT,
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
    {
      title: 'Funding Source',
      dataIndex: 'FUNDING_SOURCE',
      class: 'text-center',
      sortFn: (a, b) => a.FUNDING_SOURCE.localeCompare(b.FUNDING_SOURCE),
    },
  ]
  liability = [
    {
      title: 'Player',
      dataIndex: 'patronId',
      class: 'text-center',
      sortFn: (a, b) => a.patronId.localeCompare(b.patronId),
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Wallet',
      dataIndex: 'walletType',
      class: 'text-center',
      sortFn: (a, b) => a.walletType.localeCompare(b.walletType),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortFn: (a, b) => a.transactionType.localeCompare(b.transactionType),
    },
    {
      title: 'Amount',
      dataIndex: 'transactionAmount',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.transactionAmount.localeCompare(b.transactionAmount),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'beginningBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.beginningBalance - b.beginningBalance,
    },
    {
      title: 'Ending Balance',
      dataIndex: 'endingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.endingBalance - b.endingBalance,
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.transactionDateTime).getTime() - new Date(b.transactionDateTime).getTime(),
    },
  ]
  CashierSummaryOverall = [
    {
      title: 'Category',
      dataIndex: 'CATEGORY',
      class: 'text-center',
      sortFn: (a, b) => a.CATEGORY.localeCompare(b.CATEGORY),
    },
    {
      title: 'Current Day Totals',
      dataIndex: 'CURRENT_DAY_TOTAL',
      class: 'text-center',
      sortFn: (a, b) => a.CURRENT_DAY_TOTAL.localeCompare(b.CURRENT_DAY_TOTAL),
    },
    {
      title: 'Month To Date Totals',
      dataIndex: 'MONTH_TO_DATE_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.MONTH_TO_DATE_TOTALS.localeCompare(b.MONTH_TO_DATE_TOTALS),
    },
    {
      title: 'Year To Date Totals',
      dataIndex: 'YEAR_TO_DATE_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.YEAR_TO_DATE_TOTALS.localeCompare(b.YEAR_TO_DATE_TOTALS),
    },
    {
      title: 'Previous Year Totals',
      dataIndex: 'PREVIOUS_YEAR_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.PREVIOUS_YEAR_TOTALS.localeCompare(b.PREVIOUS_YEAR_TOTALS),
    },
  ]
  CashierSummary = [
    {
      title: 'Cashier ID',
      dataIndex: 'cashierId',
      class: 'text-center',
      sortFn: (a, b) => a.cashierId.localeCompare(b.cashierId),
    },
    {
      title: 'Cashier Name',
      dataIndex: 'cashierName',
      class: 'text-center',
      sortFn: (a, b) => a.cashierName.localeCompare(b.cashierName),
    },
    {
      title: 'Total Debit',
      dataIndex: 'cashier_totalDebit',
      class: 'text-center',
      sortFn: (a, b) => a.cashier_totalDebit.localeCompare(b.cashier_totalDebit),
    },
    {
      title: 'Total Credit',
      dataIndex: 'cashier_totalCredit',
      class: 'text-center',
      sortFn: (a, b) => a.cashier_totalCredit.localeCompare(b.cashier_totalCredit),
    },
    {
      title: 'Total Transaction',
      dataIndex: 'cashier_transactionTotal',
      class: 'text-center',
      sortFn: (a, b) => a.cashier_transactionTotal.localeCompare(b.cashier_transactionTotal),
    },
  ]
  liabilityNew = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Transaction Number',
      dataIndex: 'transactionNumber',
      class: 'text-center',
      sortFn: (a, b) => a.transactionNumber.localeCompare(b.transactionNumber),
    },
    {
      title: 'Date Issued',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Wagering Instrument Type',
      dataIndex: 'wageringInstrumentType',
      class: 'text-center',
      sortFn: (a, b) => a.wageringInstrumentType.localeCompare(b.wageringInstrumentType),
    },
    {
      title: 'Total Cashless In',
      dataIndex: 'totalCashlessIn',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.totalCashlessIn - b.totalCashlessIn,
    },
    {
      title: 'Total Cashless Out',
      dataIndex: 'totalCashlessOut',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.totalCashlessOut - b.totalCashlessOut,
    },
  ]
  CashlessMonthEnd = [
    {
      title: 'Category',
      dataIndex: 'CATEGORY',
      class: 'text-center',
      sortFn: (a, b) => a.CATEGORY.localeCompare(b.CATEGORY),
    },
    {
      title: 'Month to Date Totals',
      dataIndex: 'MONTH_TO_DATE_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.MONTH_TO_DATE_TOTALS.localCompare(b.MONTH_TO_DATE_TOTALS),
    },
    {
      title: 'Year to Date Totals',
      dataIndex: 'YEAR_TO_DATE_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.YEAR_TO_DATE_TOTALS.localCompare(b.YEAR_TO_DATE_TOTALS),
    },
    {
      title: 'Previous Year Totals',
      dataIndex: 'PREVIOUS_YEAR_TOTALS',
      class: 'text-center',
      sortFn: (a, b) => a.PREVIOUS_YEAR_TOTALS.localCompare(b.PREVIOUS_YEAR_TOTALS),
    },
  ]
  reportSummary = [
    {
      title: 'Category',
      dataIndex: 'CATEGORY',
      class: 'text-center',
      sortFn: (a, b) => a.CATEGORY.localeCompare(b.CATEGORY),
    },
    {
      title: 'Current Day Totals',
      dataIndex: 'CURRENT_DAY_TOTAL',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.CURRENT_DAY_TOTAL - b.CURRENT_DAY_TOTAL,
    },
    {
      title: 'Month-to-Date Totals',
      dataIndex: 'MONTH_TO_DATE_TOTALS',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.MONTH_TO_DATE_TOTALS - b.MONTH_TO_DATE_TOTALS,
    },
    {
      title: 'Year-to-Date Totals',
      dataIndex: 'YEAR_TO_DATE_TOTALS',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.YEAR_TO_DATE_TOTALS - b.YEAR_TO_DATE_TOTALS,
    },
    {
      title: 'Previous Year Totals',
      dataIndex: 'PREVIOUS_YEAR_TOTALS',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.PREVIOUS_YEAR_TOTALS - b.PREVIOUS_YEAR_TOTALS,
    },
  ]
  CSD = [
    {
      title: 'Employee',
      dataIndex: 'employeeId',
      class: 'text-center',
      sortFn: (a, b) => a.employeeId.localeCompare(b.employeeId),
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Player',
      dataIndex: 'patronId',
      class: 'text-center',
      sortFn: (a, b) => a.patronId.localeCompare(b.patronId),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortFn: (a, b) => a.transactionType.localeCompare(b.transactionType),
    },
    {
      title: 'Amount',
      dataIndex: 'transactionAmount',
      className: 'amount',
      sortFn: (a, b) => a.transactionAmount - b.transactionAmount,
      class: 'text-center',
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.transactionDateTime).getTime() - new Date(b.transactionDateTime).getTime(),
    },
  ]
  SA = [
    // {
    //   title: 'Alteration Log',
    //   dataIndex: 'systemAlterationType',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.systemAlterationType.localeCompare(b.systemAlterationType),
    // },
    {
      title: 'Alteration Log',
      dataIndex: 'systemAlterationLog',
      class: 'text-center',
      sortFn: (a, b) => a.systemAlterationLog.localeCompare(b.systemAlterationLog),
    },
    {
      title: 'Value Before',
      dataIndex: 'dataValueBeforeAlteration',
      class: 'text-center',
      sortFn: (a, b) => a.dataValueBeforeAlteration.localeCompare(b.dataValueBeforeAlteration),
    },
    {
      title: 'Value After',
      dataIndex: 'dataValueAfterAlteration',
      class: 'text-center',
      sortFn: (a, b) => a.dataValueAfterAlteration.localeCompare(b.dataValueAfterAlteration),
    },
    {
      title: 'Timestamp',
      dataIndex: 'logTimeStamp',
      class: 'text-center',
      sortFn: (a, b) => new Date(a.logTimeStamp).getTime() - new Date(b.logTimeStamp).getTime(),
    },
    {
      title: 'Altered by',
      dataIndex: 'alterationOwner',
      class: 'text-center',
      sortFn: (a, b) => a.alterationOwner.localeCompare(b.alterationOwner),
    },
  ]
  Player_Activity = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'gamingDeviceId',
      class: 'text-center',
      sortFn: (a, b) => a.gamingDeviceId.localeCompare(b.gamingDeviceId),
    },
    {
      title: 'Beginning Balance',
      dataIndex: 'beginningBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.beginningBalance - b.beginningBalance,
    },
    {
      title: 'Deposit',
      dataIndex: 'deposits',
      class: 'text-center',
      sortFn: (a, b) => a.deposits.localeCompare(b.deposits),
    },
    {
      title: 'Cash In',
      dataIndex: 'cashIn',
      class: 'text-center',
      sortFn: (a, b) => a.cashIn.localeCompare(b.cashIn),
    },
    {
      title: 'Cash Out',
      dataIndex: 'cashOut',
      class: 'text-center',
      sortFn: (a, b) => a.cashOut.localeCompare(b.cashOut),
    },
    {
      title: 'Withdrawals',
      dataIndex: 'withdrawals',
      class: 'text-center',
      sortFn: (a, b) => a.withdrawals.localeCompare(b.withdrawals),
    },
    {
      title: 'Adjustment',
      dataIndex: 'adjustments',
      class: 'text-center',
      sortFn: (a, b) => a.adjustments.localeCompare(b.adjustments),
    },
    {
      title: 'Ending Balance',
      dataIndex: 'endingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.endingBalance - b.endingBalance,
    },
  ]
  playerActivityDetailed = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'gamingDeviceId',
      class: 'text-center',
      sortFn: (a, b) => a.gamingDeviceId.localeCompare(b.gamingDeviceId),
    },
    {
      title: 'Game Type',
      dataIndex: 'gameType',
      class: 'text-center',
      sortFn: (a, b) => a.gameType.localeCompare(b.gameType),
    },
    {
      title: 'Transaction ID (Konnect)',
      dataIndex: 'transactionId',
      class: 'text-center',
      sortFn: (a, b) => a.transactionId.localeCompare(b.transactionId),
    },
    {
      title: 'Transaction ID (Payment Source)',
      dataIndex: 'walletTransactionId',
      class: 'text-center',
      sortFn: (a, b) => a.walletTransactionId.localeCompare(b.walletTransactionId),
    },
    {
      title: 'Transaction ID (Gaming Activity)',
      dataIndex: 'cmsTransactionId',
      class: 'text-center',
      sortFn: (a, b) => a.cmsTransactionId.localeCompare(b.cmsTransactionId),
    },
    {
      title: 'Transaction Date/Time',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Opening Balance',
      dataIndex: 'openingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.openingBalance - b.openingBalance,
    },
    {
      title: 'Deposit from Funding Source',
      dataIndex: 'depositFromFundingSource',
      class: 'text-center',
      sortFn: (a, b) => a.depositFromFundingSource.localeCompare(b.depositFromFundingSource),
    },
    {
      title: 'Withdrawals to Gaming Activity',
      dataIndex: 'withdrawalsToGamingActivity',
      class: 'text-center',
      sortFn: (a, b) => a.withdrawalsToGamingActivity.localeCompare(b.withdrawalsToGamingActivity),
    },
    {
      title: 'Deposit from Gaming Activity',
      dataIndex: 'depositFromGamingActivity',
      class: 'text-center',
      sortFn: (a, b) => a.depositFromGamingActivity.localeCompare(b.depositFromGamingActivity),
    },
    {
      title: 'Withdrawals to Funding Source',
      dataIndex: 'withdrawalsToFundingSource',
      class: 'text-center',
      sortFn: (a, b) => a.withdrawalsToFundingSource.localeCompare(b.withdrawalsToFundingSource),
    },
    {
      title: 'Adjustment',
      dataIndex: 'adjustments',
      class: 'text-center',
      sortFn: (a, b) => a.adjustments.localeCompare(b.adjustments),
    },
    {
      title: 'Closing Balance',
      dataIndex: 'closingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.closingBalance - b.closingBalance,
    },
    {
      title: 'Funding Source',
      dataIndex: 'fundingSource',
      class: 'text-center',
      // sortFn: (a, b) => a.fundingSource - b.fundingSource,
    },
    {
      title: 'Funding Destination',
      dataIndex: 'fundingDestination',
      class: 'text-center',
      // sortFn: (a, b) => a.fundingDestination - b.fundingDestination,
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy - b.processedBy,
    },
  ]
  playerActivityConsolidated = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'gamingDeviceId',
      class: 'text-center',
      sortFn: (a, b) => a.gamingDeviceId.localeCompare(b.gamingDeviceId),
    },
    {
      title: 'Internal Transaction ID',
      dataIndex: 'internalTransactionId',
      class: 'text-center',
      sortFn: (a, b) => a.internalTransactionId.localeCompare(b.internalTransactionId),
    },
    {
      title: 'Transaction Date/Time',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Opening Balance (Unwagered)*',
      dataIndex: 'openingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.openingBalance - b.openingBalance,
    },
    {
      title: 'Deposit to Gaming Activity',
      dataIndex: 'depositToGamingActivity',
      class: 'text-center',
      sortFn: (a, b) => a.depositToGamingActivity.localeCompare(b.depositToGamingActivity),
    },
    {
      title: 'Withdrawal to Funding Source',
      dataIndex: 'withdrawalsToFundingSource',
      class: 'text-center',
      sortFn: (a, b) => a.withdrawalsToFundingSource.localeCompare(b.withdrawalsToFundingSource),
    },
    {
      title: 'Adjustment',
      dataIndex: 'adjustments',
      class: 'text-center',
      sortFn: (a, b) => a.adjustments.localeCompare(b.adjustments),
    },
    {
      title: 'Closing Balance (Unwagered)*',
      dataIndex: 'closingBalance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.closingBalance - b.closingBalance,
    },
    {
      title: 'Payment Service Provider',
      dataIndex: 'paymentServiceProvider',
      class: 'text-center',
      sortFn: (a, b) => a.paymentServiceProvider - b.paymentServiceProvider,
    },
    {
      title: 'PSP Transaction ID',
      dataIndex: 'transactionId',
      class: 'text-center',
      sortFn: (a, b) => a.transactionId - b.transactionId,
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy - b.processedBy,
    },
  ]
  WATDetail = [
    {
      title: 'Gaming Area',
      dataIndex: 'GAMING_AREA',
      class: 'text-center',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.GAMING_AREA),
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.FIRST_NAME.localeCompare(b.FIRST_NAME),
    },
    {
      title: 'Last Name',
      dataIndex: 'FIRST_NAME',
      class: 'text-center',
      sortFn: (a, b) => a.LAST_NAME.localeCompare(b.LAST_NAME),
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
    {
      title: 'Account Number',
      dataIndex: 'ACCOUNT_NUMBER',
      class: 'text-center',
      sortFn: (a, b) => a.ACCOUNT_NUMBER.localeCompare(b.ACCOUNT_NUMBER),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'TRANSACTION_TYPE',
      class: 'text-center',
      sortFn: (a, b) => a.TRANSACTION_TYPE.localeCompare(b.TRANSACTION_TYPE),
    },
    {
      title: 'Amount',
      dataIndex: 'AMOUNT',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.AMOUNT - b.AMOUNT,
    },
    {
      title: 'Cashier',
      dataIndex: 'CASHIER',
      class: 'text-center',
      sortFn: (a, b) => a.CASHIER.localeCompare(b.CASHIER),
    },
  ]
  CashierSummaryFilter = [
    {
      title: 'Cashier ID',
      dataIndex: 'cashierId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Cashier Name',
      dataIndex: 'cashierName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Total Debit',
      dataIndex: 'totalDebit',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Total Credit',
      dataIndex: 'totalCredit',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Total Transaction',
      dataIndex: 'Total Transaction',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
  ]
  CashierTransactionReport = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Cashier ID',
      dataIndex: 'cashierId',
      class: 'text-center',
      sortFn: (a, b) => a.cashierId.localeCompare(b.cashierId),
    },
    {
      title: 'Cashier Name',
      dataIndex: 'cashierName',
      class: 'text-center',
      sortFn: (a, b) => a.cashierName.localeCompare(b.cashierName),
    },
    {
      title: 'Player Card No',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Date and Time',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Transaction Details',
      dataIndex: 'transactionDetails',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDetails.localeCompare(b.transactionDetails),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortFn: (a, b) => a.transactionType.localeCompare(b.transactionType),
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      class: 'text-center',
      sortFn: (a, b) => a.debit.localeCompare(b.debit),
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      class: 'text-center',
      sortFn: (a, b) => a.credit.localeCompare(b.credit),
    },
    {
      title: 'Transaction Total',
      dataIndex: 'transactionTotal',
      class: 'text-center',
      sortFn: (a, b) => a.transactionTotal.localeCompare(b.transactionTotal),
    },
  ]
  WATSummaryGaming = [
    {
      title: 'Gaming Area',
      dataIndex: 'GAMING_AREA',
      class: 'text-center',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.GAMING_AREA),
    },
    {
      title: 'WAT In Amount',
      dataIndex: 'WAT_IN',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.WAT_IN - b.WAT_IN,
    },
    {
      title: 'WAT Out Amount',
      dataIndex: 'WAT_OUT',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.WAT_OUT - b.WAT_OUT,
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
  ]
  WATSummaryOverall = [
    {
      title: 'Gaming Area',
      dataIndex: 'GAMING_AREA',
      class: 'text-center',
      sortFn: (a, b) => a.GAMING_AREA.localeCompare(b.GAMING_AREA),
    },
    {
      title: 'WAT In Amount',
      dataIndex: 'WAT_IN',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.WAT_IN - b.WAT_IN,
    },
    {
      title: 'WAT Out Amount',
      dataIndex: 'WAT_OUT',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.WAT_OUT - b.WAT_OUT,
    },
    {
      title: 'Transaction Date',
      dataIndex: 'TRANSACTION_DATE',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_DATE).getTime() - new Date(b.TRANSACTION_DATE).getTime(),
    },
  ]
  UserAccessLogs = [
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Title/Position',
      dataIndex: 'employeeTitle',
      class: 'text-center',
      sortFn: (a, b) => a.employeeTitle.localeCompare(b.employeeTitle),
    },
    {
      title: 'Date Created',
      dataIndex: 'acctCreationDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.acctCreationDateTime).getTime() - new Date(b.acctCreationDateTime).getTime(),
    },
    {
      title: 'Last Login Date',
      dataIndex: 'lastLoginDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.lastLoginDateTime).getTime() - new Date(b.lastLoginDateTime).getTime(),
    },
    {
      title: 'Last Password Change Date',
      dataIndex: 'lastPasswordChangeDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.lastPasswordChangeDateTime).getTime() -
        new Date(b.lastPasswordChangeDateTime).getTime(),
    },
    {
      title: 'Account Disabled/Deactivated Date',
      dataIndex: 'accountStatusChangeDate',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.accountStatusChangeDate).getTime() -
        new Date(b.accountStatusChangeDate).getTime(),
    },
    {
      title: 'Access Status',
      dataIndex: 'accountStatus',
      class: 'text-center',
      sortFn: (a, b) => a.accountStatus.localeCompare(b.accountStatus),
    },
    {
      title: 'Group',
      dataIndex: 'userGroup',
      class: 'text-center',
      sortFn: (a, b) => a.userGroup.localeCompare(b.userGroup),
    },
  ]
  System_Errors_Exceptions = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
      // sortFn: (a, b) => new Date(a.logTimeStamp).getTime() - new Date(b.logTimeStamp).getTime(),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'deviceId',
      class: 'text-center',
      sortFn: (a, b) => a.deviceId.localeCompare(b.deviceId),
    },
    {
      title: 'Transaction Number',
      dataIndex: 'transactionId',
      class: 'text-center',
      sortFn: (a, b) => a.transactionId.localeCompare(b.transactionId),
    },
    {
      title: 'Date and Time',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Error Type',
      dataIndex: 'errorType',
      class: 'text-center',
      sortFn: (a, b) => a.errorType.localeCompare(b.errorType),
    },
    {
      title: 'Error Description',
      dataIndex: 'errorDesc',
      class: 'text-center',
      sortFn: (a, b) => a.errorDesc.localeCompare(b.errorDesc),
    },
    {
      title: 'Attempts',
      dataIndex: 'attemptCount',
      class: 'text-center',
      sortFn: (a, b) => a.attemptCount.localeCompare(b.attemptCount),
    },
    {
      title: 'SMIB ID / Socket ID',
      dataIndex: 'SMIB_ID',
      class: 'text-center',
      sortFn: (a, b) => a.SMIB_ID.localeCompare(b.SMIB_ID),
    },
  ]
  LimitActivityReport = [
    {
      title: 'Player ID',
      dataIndex: 'playerId',
      class: 'text-center',
      sortFn: (a, b) => a.playerId.localeCompare(b.playerId),
    },
    {
      title: 'Previous Player Daily Limit',
      dataIndex: 'prevDaily',
      class: 'text-center',
      sortFn: (a, b) => a.prevDaily - b.prevDaily,
    },
    {
      title: 'New Player Daily Limit',
      dataIndex: 'newDaily',
      class: 'text-center',
      sortFn: (a, b) => a.newDaily - b.newDaily,
    },
    {
      title: 'Previous Player Weekly Limit',
      dataIndex: 'prevWeekly',
      class: 'text-center',
      sortFn: (a, b) => a.prevWeekly - b.prevWeekly,
    },
    {
      title: 'New Player Weekly Limit',
      dataIndex: 'newWeekly',
      class: 'text-center',
      sortFn: (a, b) => a.newWeekly - b.newWeekly,
    },
    {
      title: 'Previous Player Monthly Limit',
      dataIndex: 'prevMonthly',
      class: 'text-center',
      sortFn: (a, b) => a.prevMonthly - b.prevMonthly,
    },
    {
      title: 'New Player Monthly Limit',
      dataIndex: 'newMonthly',
      class: 'text-center',
      sortFn: (a, b) => a.newMonthly - b.newMonthly,
    },
    {
      title: 'Game Type',
      dataIndex: 'gameType',
      class: 'text-center',
      sortFn: (a, b) => a.gameType.localeCompare(b.gameType),
    },
    {
      title: 'Type of Change',
      dataIndex: 'changeType',
      class: 'text-center',
      sortFn: (a, b) => a.changeType.localeCompare(b.changeType),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => new Date(a.timeStamp).getTime() - new Date(b.timeStamp).getTime(),
    },
    {
      title: 'Updated by',
      dataIndex: 'updateBy',
      class: 'text-center',
      sortFn: (a, b) => a.updateBy.localeCompare(b.updateBy),
    },
  ]
  EL = [
    {
      title: 'Alteration Timestamp',
      dataIndex: 'logTimeStamp',
      class: 'text-center',
      sortFn: (a, b) => new Date(a.logTimeStamp).getTime() - new Date(b.logTimeStamp).getTime(),
    },
    {
      title: 'User ID',
      dataIndex: 'alterationUserId',
      class: 'text-center',
      sortFn: (a, b) => a.alterationUserId.localeCompare(b.alterationUserId),
    },
    {
      title: 'Alteration Type',
      dataIndex: 'dataAlterationType',
      class: 'text-center',
      sortFn: (a, b) => a.dataAlterationType.localeCompare(b.dataAlterationType),
    },
    {
      title: 'Log',
      dataIndex: 'dataAlterationLog',
      class: 'text-center',
      sortFn: (a, b) => a.dataAlterationLog.localeCompare(b.dataAlterationLog),
    },
    {
      title: 'Value Before',
      dataIndex: 'dataValueBeforeAlteration',
      class: 'text-center',
      sortFn: (a, b) => a.dataValueBeforeAlteration.localeCompare(b.dataValueBeforeAlteration),
    },
    {
      title: 'Value After',
      dataIndex: 'dataValueAfterAlteration',
      class: 'text-center',
      sortFn: (a, b) => a.dataValueAfterAlteration.localeCompare(b.dataValueAfterAlteration),
    },
    {
      title: 'Alteration Owner',
      dataIndex: 'alterationOwner',
      class: 'text-center',
      sortFn: (a, b) => a.alterationOwner.localeCompare(b.alterationOwner),
    },
  ]
  WATInOutRecon = [
    {
      title: 'Gaming Device ID',
      dataIndex: 'deviceID',
      class: 'text-center',
      sortFn: (a, b) => a.deviceID.localeCompare(b.deviceID),
    },
    {
      title: 'Total WAT In (Device)',
      dataIndex: 'wat_in_device',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.wat_in_device - b.wat_in_device,
    },
    {
      title: 'Total WAT In (System)',
      dataIndex: 'wat_in_system',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.wat_in_system - b.wat_in_system,
    },
    {
      title: 'Variance',
      dataIndex: 'variance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.variance - b.variance,
    },
    {
      title: 'Variance %',
      dataIndex: 'variancePctg',
      class: 'text-center',
      sortFn: (a, b) => a.variancePctg.localeCompare(b.variancePctg),
    },
  ]
  WATOutRecon = [
    {
      title: 'Gaming Device ID',
      dataIndex: 'deviceID',
      class: 'text-center',
      sortFn: (a, b) => a.deviceID.localeCompare(b.deviceID),
    },
    {
      title: 'Total WAT Out (Device)',
      dataIndex: 'wat_out_device',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.wat_out_device - b.wat_out_device,
    },
    {
      title: 'Total WAT Out (System)',
      dataIndex: 'wat_out_system',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.wat_out_system - b.wat_out_system,
    },
    {
      title: 'Variance',
      dataIndex: 'variance',
      className: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.variance - b.variance,
    },
    {
      title: 'Variance %',
      dataIndex: 'variancePctg',
      class: 'text-center',
      sortFn: (a, b) => a.variancePctg.localeCompare(b.variancePctg),
    },
  ]
  failedTransactions = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.propertyId.localeCompare(b.propertyId),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'deviceId',
      class: 'text-center',
      sortFn: (a, b) => a.deviceId.localeCompare(b.deviceId),
    },
    {
      title: 'Date & Time',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.transactionDateTime).getTime() - new Date(b.transactionDateTime).getTime(),
    },
    {
      title: 'Failed Transaction Amount',
      dataIndex: 'failedTransAmount',
      class: 'text-center',
      sortFn: (a, b) => a.failedTransAmount.localeCompare(b.failedTransAmount),
    },
    {
      title: 'Failed Transaction/Description',
      dataIndex: 'failedTransDesc',
      class: 'text-center',
      sortFn: (a, b) => a.failedTransDesc.localeCompare(b.failedTransDesc),
    },
    {
      title: 'Reason',
      dataIndex: 'failedTransReason',
      class: 'text-center',
      sortFn: (a, b) => a.failedTransReason.localeCompare(b.failedTransReason),
    },
    // {
    //   title: 'Attempts',
    //   dataIndex: 'attemptCount',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.attemptCount.localeCompare(b.attemptCount),
    // },
    // {
    //   title: 'SMIB ID',
    //   dataIndex: 'SMIB_ID',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.SMIB_ID.localeCompare(b.SMIB_ID),
    // },
  ]
  patronInfo = [
    {
      title: 'Account ID',
      dataIndex: 'accountId',
      class: 'text-center',
      sortFn: (a, b) => a.accountId.localeCompare(b.accountId),
      sortOrder: null,
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Player First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Player Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transactionId',
      class: 'text-center',
      sortFn: (a, b) => a.transactionId.localeCompare(b.transactionId),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transactionDate',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime(),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Cash Transaction Amount',
      dataIndex: 'cashTransactionAmount',
      class: 'text-center',
      sortFn: (a, b) => a.cashTransactionAmount.localeCompare(b.cashTransactionAmount),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortFn: (a, b) => a.transactionType.localeCompare(b.transactionType),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Client',
      dataIndex: 'Client',
      class: 'text-center',
      sortFn: (a, b) => a.Client.localeCompare(b.Client),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Client ID',
      dataIndex: 'clientId',
      class: 'text-center',
      sortFn: (a, b) => a.clientId.localeCompare(b.clientId),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Current Balance',
      dataIndex: 'currentBalance',
      class: 'text-center',
      sortFn: (a, b) => a.currentBalance.localeCompare(b.currentBalance),
      sortOrder: null,
      sortDirections: [null],
    },
    {
      title: 'Transaction Reason',
      dataIndex: 'transactionReason',
      class: 'text-center',
      sortFn: (a, b) => a.transactionReason.localeCompare(b.transactionReason),
      sortOrder: null,
      sortDirections: [null],
    },
  ]
  transactionSession = [
    {
      title: 'Account ID',
      dataIndex: 'accountId',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.accountId.localeCompare(b.accountId),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Account Transaction ID',
      dataIndex: 'accTransactionId',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.accTransactionId.localeCompare(b.accTransactionId),
      sortDirections: [null],
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transactionDate',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.transactionDate.localeCompare(b.transactionDate),
      sortDirections: [null],
    },
    {
      title: 'Account Type',
      dataIndex: 'accountType',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.accountType.localeCompare(b.accountType),
      sortDirections: [null],
    },
    {
      title: 'Cash Transaction Amount',
      dataIndex: 'cashTransactionAmount',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) =>
        new Date(a.cashTransactionAmount).getTime() - new Date(b.cashTransactionAmount).getTime(),
      sortDirections: [null],
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.transactionType.localeCompare(b.transactionType),
      sortDirections: [null],
    },
    {
      title: 'Client',
      dataIndex: 'Client',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.Client.localeCompare(b.Client),
      sortDirections: [null],
    },
    {
      title: 'Client ID',
      dataIndex: 'clientId',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.clientId.localeCompare(b.clientId),
      sortDirections: [null],
    },
    {
      title: 'Current Balance',
      dataIndex: 'currentBalance',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.currentBalance.localeCompare(b.currentBalance),
      sortDirections: [null],
    },
    {
      title: 'Transaction Reason',
      dataIndex: 'transactionReason',
      class: 'text-center',
      sortOrder: null,
      sortFn: (a, b) => a.transactionReason.localeCompare(b.transactionReason),
      sortDirections: [null],
    },
  ]
  ExceededDailyTransferReport = [
    {
      title: 'Player ID',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Machine ID',
      dataIndex: 'deviceId',
      class: 'text-center',
      sortFn: (a, b) => a.deviceID.localeCompare(b.deviceID),
    },
    {
      title: 'Date and Time Stamp',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Amount of Attempted Transfer',
      dataIndex: 'attemptedTransfer',
      class: 'text-center',
      sortFn: (a, b) => a.attemptedTransfer.localeCompare(b.attemptedTransfer),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      class: 'text-center',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
  ]
  CashierAdjustmentReport = [
    {
      title: 'Property ID',
      dataIndex: 'propertyId',
      class: 'text-center',
      sortFn: (a, b) => a.PropertyID.localeCompare(b.PropertyID),
    },
    {
      title: 'Property Name',
      dataIndex: 'propertyName',
      class: 'text-center',
      sortFn: (a, b) => a.propertyName.localeCompare(b.propertyName),
    },
    {
      title: 'Player ID',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: "Patron's First Name",
      dataIndex: 'firstName',
      class: 'text-center',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: "Patron's Last Name",
      dataIndex: 'lastName',
      class: 'text-center',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Processed by',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
    {
      title: 'Payment Type',
      dataIndex: 'paymentType',
      class: 'text-center',
      sortFn: (a, b) => a.paymentType.localeCompare(b.paymentType),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transactionId',
      class: 'text-center',
      sortFn: (a, b) => a.transactionId.localeCompare(b.transactionId),
    },
    {
      title: 'Date and Time Issued',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.amount.localeCompare(b.amount),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      class: 'text-center',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
  ]

  // KOIN DIRECT REPORT

  TransactionActivityReports = [
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNumber',
      class: 'text-center',
      sortFn: (a, b) => a.mobileNumber.localeCompare(b.mobileNumber),
    },
    // {
    //   title: 'Mobile Device ID',
    //   dataIndex: 'mobileDeviceId',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.mobileDeviceId.localeCompare(b.mobileDeviceId),
    // },
    {
      title: 'Provider Transaction ID',
      dataIndex: 'providerTransactionId',
      class: 'text-center',
      sortFn: (a, b) => a.providerTransactionId.localeCompare(b.providerTransactionId),
    },
    {
      title: 'Funding Type',
      dataIndex: 'fundingType',
      class: 'text-center',
      sortFn: (a, b) => a.fundingType.localeCompare(b.fundingType),
    },
    {
      title: 'Institution Name',
      dataIndex: 'institutionName',
      class: 'text-center',
      sortFn: (a, b) => a.institutionName.localeCompare(b.institutionName),
    },
    {
      title: 'Acct Number',
      dataIndex: 'accountNum',
      class: 'text-center',
      sortFn: (a, b) => a.accountNum.localeCompare(b.accountNum),
    },
    // {
    //   title: 'WI Number',
    //   dataIndex: 'wiNum',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.wiNum.localeCompare(b.wiNum),
    // },
    // {
    //   title: 'Player Card Number',
    //   dataIndex: 'playerCardNum',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.playerCardNum.localeCompare(b.playerCardNum),
    // },
    {
      title: 'Gaming Type',
      dataIndex: 'gameType',
      class: 'text-center',
      sortFn: (a, b) => a.gameType.localeCompare(b.gameType),
    },
    {
      title: 'Gaming Transaction ID',
      dataIndex: 'gameTranId',
      class: 'text-center',
      sortFn: (a, b) => a.gameTranId.localeCompare(b.gameTranId),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'gameDeviceId',
      class: 'text-center',
      sortFn: (a, b) => a.gameDeviceId.localeCompare(b.gameDeviceId),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => a.timeStamp.localeCompare(b.timeStamp),
    },
    {
      title: 'Internal Transaction ID',
      dataIndex: 'internalTranId',
      class: 'text-center',
      sortFn: (a, b) => a.internalTranId.localeCompare(b.internalTranId),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.amount.localeCompare(b.amount),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      class: 'text-center',
      sortFn: (a, b) => a.status.localeCompare(b.status),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      class: 'text-center',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
  ]
  FeeReport = [
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNumber',
      class: 'text-center',
      sortFn: (a, b) => a.mobileNumber.localeCompare(b.mobileNumber),
    },
    // {
    //   title: 'Mobile Device ID',
    //   dataIndex: 'mobileDeviceId',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.mobileDeviceId.localeCompare(b.mobileDeviceId),
    // },
    {
      title: 'Provider Transaction ID',
      dataIndex: 'providerTransactionId',
      class: 'text-center',
      sortFn: (a, b) => a.providerTransactionId.localeCompare(b.providerTransactionId),
    },
    {
      title: 'Funding Type',
      dataIndex: 'fundingType',
      class: 'text-center',
      sortFn: (a, b) => a.fundingType.localeCompare(b.fundingType),
    },
    {
      title: 'Institution Name',
      dataIndex: 'institutionName',
      class: 'text-center',
      sortFn: (a, b) => a.institutionName.localeCompare(b.institutionName),
    },
    {
      title: 'Acct Number',
      dataIndex: 'accountNum',
      class: 'text-center',
      sortFn: (a, b) => a.accountNum.localeCompare(b.accountNum),
    },
    // {
    //   title: 'WI Number',
    //   dataIndex: 'wiNum',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.wiNum.localeCompare(b.wiNum),
    // },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => a.timeStamp.localeCompare(b.timeStamp),
    },
    {
      title: 'Gaming Transaction ID',
      dataIndex: 'gameTranId',
      class: 'text-center',
      sortFn: (a, b) => a.gameTranId.localeCompare(b.gameTranId),
    },
    {
      title: 'Internal Transaction ID',
      dataIndex: 'internalTranId',
      class: 'text-center',
      sortFn: (a, b) => a.internalTranId.localeCompare(b.internalTranId),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.amount.localeCompare(b.amount),
    },
    {
      title: 'Fee Amount',
      dataIndex: 'feeAmount',
      class: 'text-center',
      sortFn: (a, b) => a.feeAmount.localeCompare(b.feeAmount),
    },
    {
      title: 'Charged to',
      dataIndex: 'chargedTo',
      class: 'text-center',
      sortFn: (a, b) => a.chargedTo.localeCompare(b.chargedTo),
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
  ]

  DirectExceededDailyTransferReport = [
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNumber',
      class: 'text-center',
      sortFn: (a, b) => a.mobileNumber.localeCompare(b.mobileNumber),
    },
    // {
    //   title: 'Mobile Device ID',
    //   dataIndex: 'mobileDeviceId',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.mobileDeviceId.localeCompare(b.mobileDeviceId),
    // },
    {
      title: 'Funding Type',
      dataIndex: 'fundingType',
      class: 'text-center',
      sortFn: (a, b) => a.fundingType.localeCompare(b.fundingType),
    },
    {
      title: 'Institution Name',
      dataIndex: 'institutionName',
      class: 'text-center',
      sortFn: (a, b) => a.institutionName.localeCompare(b.institutionName),
    },
    {
      title: 'Acct Number',
      dataIndex: 'accountNum',
      class: 'text-center',
      sortFn: (a, b) => a.accountNum.localeCompare(b.accountNum),
    },
    // {
    //   title: 'Player Card Number',
    //   dataIndex: 'playerCardNum',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.playerCardNum.localeCompare(b.playerCardNum),
    // },
    {
      title: 'Gaming Type',
      dataIndex: 'gameType',
      class: 'text-center',
      sortFn: (a, b) => a.gameType.localeCompare(b.gameType),
    },
    {
      title: 'Gaming Device ID',
      dataIndex: 'gameDeviceId',
      class: 'text-center',
      sortFn: (a, b) => a.gameDeviceId.localeCompare(b.gameDeviceId),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => a.timeStamp.localeCompare(b.timeStamp),
    },
    {
      title: 'Attempted Transfer Amount',
      dataIndex: 'amount',
      class: 'text-center',
      sortFn: (a, b) => a.amount.localeCompare(b.amount),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      class: 'text-center',
      sortFn: (a, b) => a.reason.localeCompare(b.reason),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      class: 'text-center',
      sortFn: (a, b) => a.status.localeCompare(b.status),
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
  ]

  DirectplayerStatusChange = [
    {
      title: 'Mobile Number',
      dataIndex: 'mobileNumber',
      class: 'text-center',
      sortFn: (a, b) => a.mobileNumber.localeCompare(b.mobileNumber),
    },
    // {
    //   title: 'Mobile Device ID',
    //   dataIndex: 'mobileDeviceId',
    //   class: 'text-center',
    //   sortFn: (a, b) => a.mobileDeviceId.localeCompare(b.mobileDeviceId),
    // },
    {
      title: 'Player Card Number',
      dataIndex: 'playerCardNumber',
      class: 'text-center',
      sortFn: (a, b) => a.playerCardNumber.localeCompare(b.playerCardNumber),
    },
    {
      title: 'Previous Player Status',
      dataIndex: 'prevPlayerStatus',
      class: 'text-center',
      sortFn: (a, b) => a.prevPlayerStatus.localeCompare(b.prevPlayerStatus),
    },
    {
      title: 'New Player Status',
      dataIndex: 'newPlayerStatus',
      class: 'text-center',
      sortFn: (a, b) => a.newPlayerStatus.localeCompare(b.newPlayerStatus),
    },
    {
      title: 'Type of Change',
      dataIndex: 'changeType',
      class: 'text-center',
      sortFn: (a, b) => a.changeType.localeCompare(b.changeType),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timeStamp',
      class: 'text-center',
      sortFn: (a, b) => a.timeStamp.localeCompare(b.timeStamp),
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
  ]
  wageringBalanceSummaryOverallData = []
  playerStatusChangeReportData = []
  patronInfoData = []
  transactionSessionData = []
  wageringDetailedReportData = []
  playerActivityData = []
  wageringBalanceSummaryAccountData = []
  playerAccountSummaryData = []
  playerAccountDetailedData = []
  liabilityData = []
  liabilityNewData = []
  liabilitySummaryData = []
  CSDData = []
  SAData = []
  LAData = []
  WATDetailData = []
  WATSummaryGamingData = []
  WATSummaryOverallData = []
  UserAccessLogsData = []
  ELData = []
  watInReconData = []
  watOutReconData = []
  failedTransactionsData = []
  System_Errors_and_Exceptions = []
  Audit_Trail_Report = []
  CashlessMonthEndRecon = []
  CTRData = []
  TARData = []
  CSRNewData = []
  CSROverallData = []
  newDataSummaryReport = []
  EDTRData = []
  setDateData: boolean = false
  setTab: any
  today = new Date()
  yesterday = new Date()
  version: any = ''
  disabledDate = (current: Date): boolean => current > new Date()

  ngOnInit(): void {
    this.yesterday.setDate(this.yesterday.getDate() - 1)
    this.agingDate = this.yesterday
    this.activatedRoute.params.subscribe(params => {
      this.changeTab(params.id)
    })

    this.getVersion()
  }

  getVersion() {
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
        ? ' (AJ)'
        : this.config.getVersion()
    }`
    // return this.report.releaseVersion().subscribe(async (data: any) => {
    //   if (data.data[0].BUILD) this.version = 'v' + data.data[0].BUILD
    // })
  }

  currentSize: any
  currentIndex: any

  resetFilter() {
    this.filteredTable = []
    this.defFilterBy = []
    this.keyword = ''
    this.dateRange = []
    this.dateSet = ''
    this.filterBy = []
    this.pageSize = 10
    this.pageTotal = 0
    this.pageIndex = 1
    this.selected_day
  }

  // If report has multiple tabs, add the id in array
  multipleTabs = ['14', '15', '23']
  tabType = ''
  private reportNames: Record<string, string> = {
    '1': 'Wagering Balance Summary Report (Overall)',
    '2': 'Wagering Balance Detailed Report (Per Account)',
    '3': 'Wagering Balance Summary Report (Per Account)',
    '4': 'Patron / Player Account Summary Report',
    '5': 'Patron / Player Account Detailed Report',
    '6': 'Liability Report (Old report)',
    '7': 'Cashier Detail Reports',
    '8': 'System Alteration Report/Log',
    '9': 'Wagering Account Transfer Detail Report (Gaming Area)',
    '10': 'Wagering Account Transfer Summary Report (Gaming Area)',
    '11': 'Wagering Account Transfer Summary Report (Overall)',
    '12': 'User Access Logs',
    '13': 'Exception Report/Log',
    '14': 'Player Activity Report',
    '15': 'Liability Report',
    '16': 'WAT-In Recon Report',
    '17': 'WAT-Out Recon Report',
    '18': 'Failed Transactions Report',
    '19': 'System Errors and Exception',
    '20': 'Audit Trail Report',
    '21': 'Cashless Month End Recon Report',
    '22': 'Cashier Transaction Report',
    '23': 'Cashier Summary Report',
    '24': 'Limit Activity Report',
    '25': 'Player Status Change Report',
    '26': 'Player Session Report',
    '27': 'Exceeded Daily Transfer Report',
    '28': 'Cashier Adjustment Report',
    '29': 'Transaction Activity Report',
    '30': 'Fee Report',
  }

  changeTab(tab) {
    if (this.tabSelected != tab) {
      this.filteredTable = []
      this.defFilterBy = []
      this.keyword = ''
      this.dateRange = []
      this.filterBy = []
      this.pageIndex = 1
    }
    this.currentSort = {
      key: null,
      value: null,
    }

    this.tabSelected = tab
    this.report_id = tab

    // Update breadcrumb with the actual report name
    const reportName = this.reportNames[tab] || 'Report'
    const currentUrl = `/koin-direct/reports/report-table/`
    this.breadcrumbService.updateBreadcrumbTitle(currentUrl, reportName)

    if (tab === '1') {
      this.getReportWageringBalanceSummaryOverall()
      this.report_fields = this.wageringBalanceSummaryOverall
    } else if (tab === '2') {
      this.getReportWageringDetailedReport()
      this.report_fields = this.wageringDetailedReport
    } else if (tab === '3') {
      this.getReportWageringBalanceSummaryAccount()
      this.report_fields = this.wageringBalanceSummaryAccount
    } else if (tab === '4') {
      this.getReportPlayerAccountSummary()
      this.report_fields = this.playerAccountSummary
    } else if (tab === '5') {
      this.getReportPlayerAccountDetailed()
      this.report_fields = this.playerAccountDetailed
    } else if (tab === '6') {
      this.getReportLiability()
      this.report_fields = this.liability
    } else if (tab === '7') {
      this.getReportCSD()
      this.report_fields = this.CSD
    } else if (tab === '8') {
      this.setDateData ? this.getReportSA() : ''
      this.report_fields = this.SA
    } else if (tab === '9') {
      this.getReportWATDetail()
      this.report_fields = this.WATDetail
    } else if (tab === '10') {
      this.getReportWATSummaryGaming()
      this.report_fields = this.WATSummaryGaming
    } else if (tab === '11') {
      this.getReportWATSummaryOverall()
      this.report_fields = this.WATSummaryOverall
    } else if (tab === '12') {
      this.setDateData ? this.getReportUserAccessLogs() : ''
      this.report_fields = this.UserAccessLogs
    } else if (tab === '13') {
      this.getReportEL()
      this.report_fields = this.EL
    } else if (tab === '16') {
      this.setDateData ? this.getReportWatInRecon() : ''
      this.report_fields = this.WATInOutRecon
    } else if (tab === '17') {
      this.setDateData ? this.getReportWatOutRecon() : ''
      this.report_fields = this.WATOutRecon
    } else if (tab === '18') {
      this.setDateData ? this.getFailedTransactions() : ''
      this.report_fields = this.failedTransactions
    } else if (tab === '19') {
      this.setDateData ? this.getSystemErrorsandExceptions() : ''
      this.report_fields = this.System_Errors_Exceptions
    } else if (tab === '20') {
      this.setDateData ? this.getAuditTrailReport() : ''
      this.report_fields = this.AuditTrailReport
    } else if (tab == '21') {
      this.setDateData ? this.getCashlessMonthEnd() : ''
      this.report_fields = this.CashlessMonthEnd
    } else if (tab === '22') {
      this.setDateData ? this.getCashierTransactionReport() : ''
      this.report_fields = this.CashierTransactionReport
    } else if (tab == '24') {
      this.setDateData ? this.getLimitActivityReport() : ''
      this.report_fields = this.LimitActivityReport
    } else if (tab == '25') {
      this.setDateData ? this.getPlayerStatusChangeReport() : ''
      this.report_fields =
        this.metadata.client != 'lnw' ? this.playerStatusChange : this.DirectplayerStatusChange
    } else if (tab == '26') {
      this.setDateData ? this.getPatronInfoReport() : ''
      this.report_fields = this.patronInfo
      this.pageSize = 100
    } else if (tab == '27') {
      this.setDateData ? this.getExceededDailyTransferReport() : ''
      this.report_fields =
        this.metadata.client != 'lnw'
          ? this.ExceededDailyTransferReport
          : this.DirectExceededDailyTransferReport
    } else if (tab == '28') {
      this.setDateData ? this.getCashierAdjustmentReport() : ''
      this.report_fields = this.CashierAdjustmentReport
    } else if (tab == '29') {
      this.setDateData ? this.getTransactionActivityReports() : ''
      this.report_fields = this.TransactionActivityReports
    } else if (tab == '30') {
      this.setDateData ? this.getFeeReports() : ''
      this.report_fields = this.FeeReport
    } else if (this.multipleTabs.indexOf(tab) != -1) {
      this.clickTab(tab, this.currentTab)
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
  }
  options: any
  setOptions() {
    let start = '',
      end = '',
      startNewDate = '',
      endNewDate = ''
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'

    end = moment(this.misc.defaultReportEndDate)
      .add(1, 'days')
      .format(date_format)

    start = this.dateSet
      ? moment(this.dateSet).format(date_format)
      : this.tabSelected == '14' && this.currentTab === 2
      ? moment(new Date()).format(date_format)
      : this.misc.defaultReportStartDate
    this.selected_day = start
    if (date[0] && date[1]) {
      startNewDate = moment(date[0]).format(date_format)
      endNewDate = moment(date[1]).format(date_format)
      if (startNewDate.split(' ')[1] == '12:00:00' && endNewDate.split(' ')[1] == '12:00:00') {
        start = moment(date[0])
          .set('h', 0)
          .set('m', 0)
          .set('s', 0)
          .format(date_format)
        end = moment(date[1])
          .set('h', 23)
          .set('m', 59)
          .set('s', 59)
          .format(date_format)
      } else {
        start = moment(date[0]).format(date_format)
        end = moment(date[1]).format(date_format)
      }
      this.selected_day = start + ';' + end
    }
    if (
      ((this.multipleTabs.indexOf(this.tabSelected) != -1 && this.currentTab === 2) ||
        (this.tabSelected == '14' && this.currentTab === 1)) &&
      this.tabSelected == '26' &&
      this.currentTab !== 2
    ) {
      start = this.dateSet ? moment(this.dateSet).format(date_format) : ''
      this.selected_day = start
    }
    if (this.search == true) this.pageIndex = 1
    this.search = false
    if (
      (this.filterBy && this.keyword) ||
      (this.dateRange && this.dateRange.length > 0 && this.tabSelected === '26') ||
      (this.dateRange &&
        this.dateRange.length > 0 &&
        this.tabSelected === '23' &&
        this.currentTab === 1)
    ) {
      let filters =
        this.filterBy.length > 0
          ? this.filterBy
          : [
              'cashierId',
              'cashierName',
              'totalDebit',
              'totalCredit',
              'accountId',
              'firstName',
              'lastName',
            ]
      let filterby = filters
        .join('|')
        .replace(/_/g, '')
        .replace(/currency/gi, '')
      this.options = {
        filter: filterby,
        value: this.keyword,
        startdate: start,
        enddate: end,
      }
    } else if ((this.filterBy && this.keyword) || (this.dateRange && this.dateRange.length > 0)) {
      // this.pageIndex = this.pageIndex > 1 ? 1 : this.pageIndex
      let filters = this.filterBy.length > 0 ? this.filterBy : this.defFilterBy
      let filterby = filters
        .join('|')
        .toLowerCase()
        .replace(/_/g, '')
        .replace(/currency/gi, '')
      this.options = {
        filter: '',
        value: '',
        startdate: `${start}`,
        enddate: `${end}`,
      }
    } else if (this.dateSet) {
      this.options = {
        filter: '',
        value: '',
        startdate: this.selected_day,
        enddate: '',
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
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWageringBalanceSummaryOverall)).subscribe(state => {
      const dataList = state.ReportWageringBalanceSummaryOverall
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.wageringBalanceSummaryOverallData = dataList.data
          this.filtered_wageringBalanceSummaryOverall = this.wageringBalanceSummaryOverallData
        }
      }, 250)
    })
  }
  getPlayerStatusChangeReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.PlayerStatusChangeReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getPlayerStatusChangeReport)).subscribe(state => {
      const dataList = state.ReportPlayerStatusChangeReport
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.playerStatusChangeReportData = dataList.data
          this.filtered_PSCR = this.playerStatusChangeReportData
        }
      }, 250)
    })
  }
  getPatronInfoReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.PatronInfoReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getPatronInfoReport)).subscribe(state => {
      const dataList = state.ReportPatronInfoReport
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          this.accountIds = []
          this.accountIdsCount = []
          let count = 1

          this.accountIds = dataList.accountIds
          this.accountIdsCount = dataList.accountIdsCount
          this.patronInfoData = dataList.data
          this.filtered_patronInfo = this.patronInfoData
        }
      }, 250)
    })
  }
  accountIds = []
  accountIdsCount = []
  rowHover = false
  getTransactionSessionReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.TransactionSessionReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getTransactionSessionReport)).subscribe(state => {
      const dataList = state.ReportTransactionSession
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          this.accountIds = []
          this.accountIdsCount = []
          let count = 1

          dataList.data.map(data => {
            if (this.accountIds.indexOf(data.accountId) == -1) {
              count = 1
              this.accountIds.push(data.accountId)
              data.show = true
            } else {
              this.accountIdsCount[this.accountIds.indexOf(data.accountId)] = ++count
              data.show = false
            }
          })
          this.transactionSessionData = dataList.data
          this.filtered_transactionSession = this.transactionSessionData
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
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWageringDetailedReport)).subscribe(state => {
      const dataList = state.ReportWageringDetailedReport
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.wageringDetailedReportData = dataList.data
          this.filtered_wageringDetailedReport = this.wageringDetailedReportData
        }
      }, 250)
    })
  }
  getPlayerActivityReport(type) {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPlayerActivity({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
        type,
      }),
    )
    this.store.pipe(select(Reducers.getPlayerActivityReport)).subscribe(state => {
      const dataList = state.PlayerActivity
      this.startDateExport = this.selected_day
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList[this.tabType].total
          let dataHolder = dataList[this.tabType].data
          let tmpData = dataHolder
          if (this.tabType == 'DAILY_REPORT') {
            this.endDateExport = this.selected_day
            if (tmpData.length > 0) {
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              this.grand_total_display = this.grand_total
              this.playerActivityData = dataHolder.slice(0, dataHolder.length - 1)
            } else {
              this.playerActivityData = []
            }
          } else if (this.tabType == 'DETAILED') {
            this.startDateExport = this.options.startdate
            this.endDateExport = this.options.enddate
            if (tmpData.length > 0) {
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              this.grand_total_display = this.grand_total
              this.playerActivityData = dataHolder.slice(0, dataHolder.length - 1)
            } else {
              this.playerActivityData = []
            }
          } else if (this.tabType == 'CONSOLIDATED') {
            this.startDateExport = this.options.startdate
            this.endDateExport = this.options.enddate
            if (tmpData.length > 0) {
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              this.grand_total_display = this.grand_total
              this.playerActivityData = dataHolder.slice(0, dataHolder.length - 1)
            } else {
              this.playerActivityData = []
            }
          } else {
            this.endDateExport = ''
            this.playerActivityData = dataHolder
          }
          this.filtered_playerActivityReport[this.tabType] = this.playerActivityData
        }
      }, 250)
    })
  }
  getReportWageringBalanceSummaryAccount() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWageringBalanceSummaryAccount({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWageringBalanceSummaryAccount)).subscribe(state => {
      const dataList = state.ReportWageringBalanceSummaryAccount
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.wageringBalanceSummaryAccountData = dataList.data
          this.filtered_wageringBalanceSummaryAccount = this.wageringBalanceSummaryAccountData
        }
      }, 250)
    })
  }

  getCashlessMonthEnd() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCashlessMonthEndRecon({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportCME)).subscribe(state => {
      const dataList = state.ReportCashlessMonthEndRecon
      this.startDateExport = this.selected_day
      this.endDateExport = this.selected_day
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.CashlessMonthEndRecon = dataList.data
          this.filtered_CME = this.CashlessMonthEndRecon
        }
      }, 250)
    })
  }
  getReportPlayerAccountSummary() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPlayerAccountSummary({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportPlayerAccountSummary)).subscribe(state => {
      const dataList = state.ReportPlayerAccountSummary
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.playerAccountSummaryData = dataList.data
          this.filtered_playerAccountSummary = this.playerAccountSummaryData
        }
      }, 250)
    })
  }
  getReportPlayerAccountDetailed() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportPlayerAccountDetailed({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportPlayerAccountDetailed)).subscribe(state => {
      const dataList = state.ReportPlayerAccountDetailed
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.playerAccountDetailedData = dataList.data
          this.filtered_playerAccountDetailed = this.playerAccountDetailedData
        }
      }, 250)
    })
  }
  getReportLiability() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportLiability({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportLiability)).subscribe(state => {
      const dataList = state.ReportLiability['Old']
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.liabilityData = dataList.data
          this.filtered_liability = this.liabilityData
        }
      }, 250)
    })
  }
  getReportLiabilityNew(type) {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportLiabilityNew({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: type === 'DETAILED' ? this.sortFieldSettle : this.sortField,
        sortType: type === 'DETAILED' ? this.sortOrderSettle : this.sortOrder,
        type,
      }),
    )
    this.store.pipe(select(Reducers.getReportLiabilityNew)).subscribe(state => {
      const dataList = state.ReportLiability
      this.startDateExport = this.options.startdate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList[this.tabType].total
          let dataHolder = dataList[this.tabType].data
          let tmpData = dataHolder
          if (this.tabType == 'DETAILED') {
            this.endDateExport = this.options.enddate
            if (tmpData.length > 0) {
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              this.grand_total_display = this.grand_total
              this.liabilityNewData = dataHolder.slice(0, dataHolder.length - 1)
            } else {
              this.endDateExport = ''
              this.liabilityNewData = []
            }
          } else {
            this.liabilityNewData = dataHolder
          }
          this.filtered_liabilityNew[this.tabType] = this.liabilityNewData
        }
      }, 250)
    })
  }
  getCashierSummaryReport(type) {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCashierSummary({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
        type,
      }),
    )
    this.store.pipe(select(Reducers.getCashierSummaryReport)).subscribe(state => {
      const dataList = state.ReportCashierSummary
      this.startDateExport = this.options.startdate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          if (this.tabType == 'SUMMARY') {
            this.endDateExport = this.options.enddate
            if (tmpData.length > 0) {
              this.CSRNewData = dataHolder.slice(0, dataHolder.length - 1)
              this.filtered_newCSRNewData = this.CSRNewData
            }
          } else if (this.tabType == 'OVERALL') {
            this.endDateExport = ''
            this.CSROverallData = tmpData.slice(tmpData.length - 1)[0]
            this.filtered_CashierSummary_Overall = this.CSROverallData
            let x = [this.filtered_CashierSummary_Overall]

            let y = x.map(res => {
              res.data = [
                {
                  CATEGORY: 'Total Debit',
                  CURRENT_DAY_TOTAL: isNaN(res.totalDebit.CURRENT_DAY_TOTAL)
                    ? res.totalDebit.CURRENT_DAY_TOTAL
                    : this.currencyPipe.transform(
                        res.totalDebit.CURRENT_DAY_TOTAL,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  MONTH_TO_DATE_TOTALS: isNaN(res.totalDebit.MONTH_TO_DATE_TOTALS)
                    ? res.totalDebit.MONTH_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.totalDebit.MONTH_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(res.totalDebit.YEAR_TO_DATE_TOTALS)
                    ? res.totalDebit.YEAR_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.totalDebit.YEAR_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(res.totalDebit.PREVIOUS_YEAR_TOTALS)
                    ? res.totalDebit.PREVIOUS_YEAR_TOTALS
                    : this.currencyPipe.transform(
                        res.totalDebit.PREVIOUS_YEAR_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                },
                {
                  CATEGORY: 'Total Credit',
                  CURRENT_DAY_TOTAL: isNaN(res.totalCredit.CURRENT_DAY_TOTAL)
                    ? res.totalCredit.CURRENT_DAY_TOTAL
                    : this.currencyPipe.transform(
                        res.totalCredit.CURRENT_DAY_TOTAL,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  MONTH_TO_DATE_TOTALS: isNaN(res.totalCredit.MONTH_TO_DATE_TOTALS)
                    ? res.totalCredit.MONTH_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.totalCredit.MONTH_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(res.totalCredit.YEAR_TO_DATE_TOTALS)
                    ? res.totalCredit.YEAR_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.totalCredit.YEAR_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(res.totalCredit.PREVIOUS_YEAR_TOTALS)
                    ? res.totalCredit.PREVIOUS_YEAR_TOTALS
                    : this.currencyPipe.transform(
                        res.totalCredit.PREVIOUS_YEAR_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                },
                {
                  CATEGORY: 'Total Transaction',
                  CURRENT_DAY_TOTAL: isNaN(res.transactionTotal.CURRENT_DAY_TOTAL)
                    ? res.transactionTotal.CURRENT_DAY_TOTAL
                    : this.currencyPipe.transform(
                        res.transactionTotal.CURRENT_DAY_TOTAL,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  MONTH_TO_DATE_TOTALS: isNaN(res.transactionTotal.MONTH_TO_DATE_TOTALS)
                    ? res.transactionTotal.MONTH_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.transactionTotal.MONTH_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(res.transactionTotal.YEAR_TO_DATE_TOTALS)
                    ? res.transactionTotal.YEAR_TO_DATE_TOTALS
                    : this.currencyPipe.transform(
                        res.transactionTotal.YEAR_TO_DATE_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(res.transactionTotal.PREVIOUS_YEAR_TOTALS)
                    ? res.transactionTotal.PREVIOUS_YEAR_TOTALS
                    : this.currencyPipe.transform(
                        res.transactionTotal.PREVIOUS_YEAR_TOTALS,
                        'USD',
                        'symbol',
                        '1.2-2',
                      ),
                },
              ]
              return (this.filtered_latest_data = res)
            })
          }
        }
      }, 250)
    })
  }
  getReportCSD() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCSD({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportCSD)).subscribe(state => {
      const dataList = state.ReportCSD
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.CSDData = dataList.data
          this.filtered_CSD = this.CSDData
        }
      }, 250)
    })
  }
  getCashierTransactionReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCashierTransactions({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getCashierTransactionReport)).subscribe(state => {
      const dataList = state.ReportCashierTransaction
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display = this.grand_total
          this.CTRData = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_CashierTransaction = this.CTRData
        }
      }, 250)
    })
  }
  getLimitActivityReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.LimitActivityReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getLimitActivityReport)).subscribe(state => {
      const dataList = state.ReportLimitActivity
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.LAData = dataList.data
          this.filtered_LimitActivityReport = this.LAData
        }
      }, 250)
    })
  }
  getReportSA() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportSA({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportSA)).subscribe(state => {
      const dataList = state.ReportSA
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.SAData = dataList.data
          this.filtered_SA = this.SAData
        }
      }, 250)
    })
  }
  getReportWATDetail() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWATDetail({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWATDetail)).subscribe(state => {
      const dataList = state.ReportWATDetail
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.WATDetailData = dataList.data
          this.filtered_WATDetail = this.WATDetailData
        }
      }, 250)
    })
  }
  getReportWATSummaryGaming() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWATSummaryGaming({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWATSummaryGaming)).subscribe(state => {
      const dataList = state.ReportWATSummaryGaming
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.WATSummaryGamingData = dataList.data
          this.filtered_WATSummaryGaming = this.WATSummaryGamingData
        }
      }, 250)
    })
  }
  getReportWATSummaryOverall() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWATSummaryOverall({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWATSummaryOverall)).subscribe(state => {
      const dataList = state.ReportWATSummaryOverall
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.WATSummaryOverallData = dataList.data
          this.filtered_WATSummaryOverall = this.WATSummaryOverallData
        }
      }, 250)
    })
  }
  getReportUserAccessLogs() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportUserAccessLogs({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportUserAccessLogs)).subscribe(state => {
      const dataList = state.ReportUserAccessLogs
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.UserAccessLogsData = dataList.data
          this.filtered_UserAccessLogs = this.UserAccessLogsData
        }
      }, 250)
    })
  }
  getReportEL() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportEL({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportEL)).subscribe(state => {
      const dataList = state.ReportEL
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.ELData = dataList.data
          this.filtered_EL = this.ELData
        }
      }, 250)
    })
  }
  getReportWatInRecon() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWatInRecon({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWatInRecon)).subscribe(state => {
      const dataList = state.ReportWatInRecon
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display = this.grand_total
          this.watInReconData = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_watInRecon = this.watInReconData
        }
      }, 250)
    })
  }
  getReportWatOutRecon() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportWatOutRecon({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportWatOutRecon)).subscribe(state => {
      const dataList = state.ReportWatOutRecon
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display = this.grand_total
          this.watOutReconData = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_watOutRecon = this.watOutReconData
        }
      }, 250)
    })
  }
  getFailedTransactions() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportFailedTransactions({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getFailedTransactions)).subscribe(state => {
      const dataList = state.ReportFailedTransactions
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display = this.grand_total
          this.failedTransactionsData = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_failedTransactions = this.failedTransactionsData
        }
      }, 250)
    })
  }
  getSystemErrorsandExceptions() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportSystemErrorsandExceptions({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getSystemErrorsandExceptions)).subscribe(state => {
      const dataList = state.ReportSystemErrorsandExceptions
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          // this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          // this.grand_total_display = this.grand_total
          // this.failedTransactionsData = dataHolder.slice(0, dataHolder.length - 1)
          this.System_Errors_and_Exceptions = dataHolder
          this.filtered_SystemErrors = this.System_Errors_and_Exceptions
        }
      }, 250)
    })
  }
  getAuditTrailReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportAuditTrail({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getReportAuditTrail)).subscribe(state => {
      const dataList = state.ReportAuditTrail
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display = this.grand_total
          this.Audit_Trail_Report = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_Audit_Trail_Report = this.Audit_Trail_Report
        }
      }, 250)
    })
  }
  getExceededDailyTransferReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportExceededDailyTransfer({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getExceededDailyTransferReport)).subscribe(state => {
      const dataList = state.ReportExceededDailyTransfer
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.EDTRData = dataHolder.slice(0, dataHolder.length - 1)
          this.filtered_ExceededDailyTransfer = dataHolder
        }
      }, 250)
    })
  }
  getCashierAdjustmentReport() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.ReportCashierAdjustment({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getCashierAdjustmentReport)).subscribe(state => {
      const dataList = state.ReportCashierAdjustment
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.filtered_CashierAdjustmentReport = dataHolder
        }
      }, 250)
    })
  }
  //KOIN DIRECT REPORTS
  getTransactionActivityReports() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.TransactionActivityReports({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getTransactionActivityReport)).subscribe(state => {
      const dataList = state.TransactionActivityReport
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.filtered_TransactionActivityReport = dataHolder.slice(0, dataHolder.length - 1)
          let successTransactions = this.filtered_TransactionActivityReport.reduce(
            (total: number, data: any) => {
              return data.status == 'A' ? total + Number(data.amount.replace(/[$,]/g, '')) : total
            },
            0,
          )
          let failedTransactions = this.filtered_TransactionActivityReport.reduce(
            (total: number, data: any) => {
              return data.status == 'F' ? total + Number(data.amount.replace(/[$,]/g, '')) : total
            },
            0,
          )
          successTransactions = this.currencyPipe.transform(
            successTransactions,
            'USD',
            'symbol',
            '1.2-2',
          )
          failedTransactions = this.currencyPipe.transform(
            failedTransactions,
            'USD',
            'symbol',
            '1.2-2',
          )
          this.grand_total_display = tmpData.slice(tmpData.length - 1)[0]
          this.grand_total_display.successTotal = successTransactions
          this.grand_total_display.failedTotal = failedTransactions

          console.log(this.grand_total_display)
        }
      }, 250)
    })
  }

  getFeeReports() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.FeeReport({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getFeeReport)).subscribe(state => {
      const dataList = state.FeeReports
      this.startDateExport = this.options.startdate
      this.endDateExport = this.options.enddate
      setTimeout(() => {
        if (dataList) {
          this.pageTotal = dataList.total
          let dataHolder = dataList.data
          let tmpData = dataHolder
          this.grand_total_display = tmpData.slice(tmpData.length - 1)[0]
          this.filtered_FeeReport = dataHolder.slice(0, dataHolder.length - 1)
        }
      }, 250)
    })
  }

  replaceTable(data) {
    if (this.tabSelected === '1') {
      this.filtered_wageringBalanceSummaryOverall = data
    } else if (this.tabSelected === '2') {
      this.filtered_wageringDetailedReport = data
    } else if (this.tabSelected === '3') {
      this.filtered_wageringBalanceSummaryAccount = data
    } else if (this.tabSelected === '4') {
      this.filtered_playerAccountSummary = data
    } else if (this.tabSelected === '5') {
      this.filtered_playerAccountDetailed = data
    } else if (this.tabSelected === '6') {
      this.filtered_WATDetail = data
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

    if (this.tabSelected == '2') {
      field = 'TRANSACTION_TIMESTAMP'
    } else {
      field = 'TRANSACTION_DATE'
    }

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
  has_gt: boolean = false
  padding: number = 0
  footerpadding: number = 0

  setJson(title, pdf?) {
    this.getCutOff()
    this.has_gt = false
    this.padding = 0
    if (this.sortField && this.sortOrder) {
      this.sortField = this.sortField.indexOf('Currency')
        ? this.sortField.replace('Currency', '')
        : this.sortField
      let isNumber = false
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
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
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
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.wageringBalanceSummaryAccount.length - 1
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
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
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
              v.CREDIT = typeof v.CREDIT !== 'object' ? v.CREDIT : 0
              v.DEBIT = typeof v.DEBIT !== 'object' ? v.DEBIT : 0
              v.TOTAL_CREDIT = typeof v.TOTAL_CREDIT !== 'object' ? v.TOTAL_CREDIT : 0
              v.TOTAL_DEBIT = typeof v.TOTAL_DEBIT !== 'object' ? v.TOTAL_DEBIT : 0
              v.ENDING_BALANCE = typeof v.ENDING_BALANCE !== 'object' ? v.ENDING_BALANCE : 0

              v.BEGINNING_BALANCE = this.misc.transformCurrency(v.BEGINNING_BALANCE)
              v.CREDIT = this.misc.transformCurrency(v.CREDIT)
              v.DEBIT = this.misc.transformCurrency(v.DEBIT)
              v.TOTAL_CREDIT = this.misc.transformCurrency(v.TOTAL_CREDIT)
              v.TOTAL_DEBIT = this.misc.transformCurrency(v.TOTAL_DEBIT)
              v.ENDING_BALANCE = this.misc.transformCurrency(v.ENDING_BALANCE)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.wageringDetailedReport.length - 1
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
    } else if (this.tabSelected === '3') {
      this.report
        .getReportWageringBalanceSummaryAccount({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.ACCOUNT_NUMBER = typeof v.ACCOUNT_NUMBER !== 'object' ? v.ACCOUNT_NUMBER : ''
              v.BEGINNING_BALANCE =
                typeof v.BEGINNING_BALANCE !== 'object' ? v.BEGINNING_BALANCE : 0
              v.CASH_IN = typeof v.CASH_IN !== 'object' ? v.CASH_IN : 0
              v.CASH_OUT = typeof v.CASH_OUT !== 'object' ? v.CASH_OUT : 0
              v.ENDING_BALANCE = typeof v.ENDING_BALANCE !== 'object' ? v.ENDING_BALANCE : 0
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.BEGINNING_BALANCE = this.misc.transformCurrency(v.BEGINNING_BALANCE)
              v.CASH_IN = this.misc.transformCurrency(v.CASH_IN)
              v.CASH_OUT = this.misc.transformCurrency(v.CASH_OUT)
              v.ENDING_BALANCE = this.misc.transformCurrency(v.ENDING_BALANCE)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.wageringBalanceSummaryAccount.length - 1
            this.JsonFields = this.wageringBalanceSummaryAccount.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.wageringBalanceSummaryAccount.map(a => {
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
        .getReportPlayerAccountSummary({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.ACCOUNT_NUMBER = typeof v.ACCOUNT_NUMBER !== 'object' ? v.ACCOUNT_NUMBER : ''
              v.BEGINNING_BALANCE =
                typeof v.BEGINNING_BALANCE !== 'object' ? v.BEGINNING_BALANCE : 0
              v.ENDING_BALANCE = typeof v.ENDING_BALANCE !== 'object' ? v.ENDING_BALANCE : 0
              v.FUNDING_SOURCE = typeof v.FUNDING_SOURCE !== 'object' ? v.FUNDING_SOURCE : ''
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.BEGINNING_BALANCE = this.misc.transformCurrency(v.BEGINNING_BALANCE)
              v.ENDING_BALANCE = this.misc.transformCurrency(v.ENDING_BALANCE)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.playerAccountSummary.length - 1
            this.JsonFields = this.playerAccountSummary.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.playerAccountSummary.map(a => {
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
    } else if (this.tabSelected === '5') {
      this.report
        .getReportPlayerAccountDetailed({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.ACCOUNT_NUMBER = typeof v.ACCOUNT_NUMBER !== 'object' ? v.ACCOUNT_NUMBER : ''
              v.GAMING_MACHINE_NUMBER =
                typeof v.GAMING_MACHINE_NUMBER !== 'object' ? v.GAMING_MACHINE_NUMBER : ''
              v.AMOUNT = typeof v.AMOUNT !== 'object' ? v.AMOUNT : 0
              v.FUNDING_SOURCE = typeof v.FUNDING_SOURCE !== 'object' ? v.FUNDING_SOURCE : ''
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.AMOUNT = this.misc.transformCurrency(v.AMOUNT)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.playerAccountDetailed.length - 1
            this.JsonFields = this.playerAccountDetailed.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.playerAccountDetailed.map(a => {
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
      this.report
        .getReportLiability({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              v.patronId = typeof v.patronId !== 'object' ? v.patronId : ''
              v.walletType = typeof v.walletType !== 'object' ? v.walletType : ''
              v.transactionType = typeof v.transactionType !== 'object' ? v.transactionType : ''
              v.transactionAmount =
                typeof v.transactionAmount !== 'object' ? v.transactionAmount : 0
              v.beginningBalance = typeof v.beginningBalance !== 'object' ? v.beginningBalance : 0
              v.endingBalance = typeof v.endingBalance !== 'object' ? v.endingBalance : 0
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.transactionAmount = this.misc.transformCurrency(v.transactionAmount)
              v.beginningBalance = this.misc.transformCurrency(v.beginningBalance)
              v.endingBalance = this.misc.transformCurrency(v.endingBalance)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.liability.length - 1
            this.JsonFields = this.liability.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.liability.map(a => {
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
    } else if (this.tabSelected === '7') {
      this.report
        .getReportCSD({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.employeeId = typeof v.employeeId !== 'object' ? v.employeeId : ''
              v.patronId = typeof v.patronId !== 'object' ? v.patronId : ''
              v.transactionType = typeof v.transactionType !== 'object' ? v.transactionType : ''
              v.transactionAmount =
                typeof v.transactionAmount !== 'object' ? v.transactionAmount : 0
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''

              v.transactionAmount = this.misc.transformCurrency(v.transactionAmount)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.CSD.length - 1
            this.JsonFields = this.CSD.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.CSD.map(a => {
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
    } else if (this.tabSelected === '8') {
      this.report
        .getReportSA({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.systemAlterationType =
                typeof v.systemAlterationType !== 'object' ? v.systemAlterationType : ''
              v.systemAlterationLog =
                typeof v.systemAlterationLog !== 'object' ? v.systemAlterationLog : ''
              v.dataValueBeforeAlteration =
                typeof v.dataValueBeforeAlteration !== 'object'
                  ? v.dataValueBeforeAlteration.replace(/\n/g, '')
                  : ''
              v.dataValueAfterAlteration =
                typeof v.dataValueAfterAlteration !== 'object'
                  ? v.dataValueAfterAlteration.replace(/\n/g, '')
                  : ''
              v.logTimeStamp = typeof v.logTimeStamp !== 'object' ? v.logTimeStamp : ''
              v.alterationOwner = typeof v.alterationOwner !== 'object' ? v.alterationOwner : ''
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.SA.length - 1
            this.JsonFields = this.SA.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData +=
                element.systemAlterationLog +
                ',' +
                `"${element.dataValueBeforeAlteration}"` +
                ',' +
                `"${element.dataValueAfterAlteration}"` +
                ',' +
                element.logTimeStamp +
                ',' +
                element.alterationOwner +
                ','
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
        .getReportWATDetail({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.GAMING_AREA = typeof v.GAMING_AREA !== 'object' ? v.GAMING_AREA : ''
              v.ACCOUNT_NUMBER = typeof v.ACCOUNT_NUMBER !== 'object' ? v.ACCOUNT_NUMBER : ''
              v.AMOUNT = typeof v.AMOUNT !== 'object' ? v.AMOUNT : 0
              v.TRANSACTION_TYPE = typeof v.TRANSACTION_TYPE !== 'object' ? v.TRANSACTION_TYPE : ''
              v.CASHIER = typeof v.CASHIER !== 'object' ? v.CASHIER : ''
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.AMOUNT = this.misc.transformCurrency(v.AMOUNT)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.WATDetail.length - 1
            this.JsonFields = this.WATDetail.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.WATDetail.map(a => {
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
        .getReportWATSummaryGaming({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.GAMING_AREA = typeof v.GAMING_AREA !== 'object' ? v.GAMING_AREA : ''
              v.WAT_IN = typeof v.WAT_IN !== 'object' ? v.WAT_IN : 0
              v.WAT_OUT = typeof v.WAT_OUT !== 'object' ? v.WAT_OUT : 0
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.WAT_IN = this.misc.transformCurrency(v.WAT_IN)
              v.WAT_OUT = this.misc.transformCurrency(v.WAT_OUT)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.WATSummaryGaming.length - 1
            this.JsonFields = this.WATSummaryGaming.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.WATSummaryGaming.map(a => {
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
        .getReportWATSummaryOverall({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.GAMING_AREA = typeof v.GAMING_AREA !== 'object' ? v.GAMING_AREA : ''
              v.WAT_IN = typeof v.WAT_IN !== 'object' ? v.WAT_IN : 0
              v.WAT_OUT = typeof v.WAT_OUT !== 'object' ? v.WAT_OUT : 0
              v.TRANSACTION_DATE = typeof v.TRANSACTION_DATE !== 'object' ? v.TRANSACTION_DATE : ''

              v.WAT_IN = this.misc.transformCurrency(v.WAT_IN)
              v.WAT_OUT = this.misc.transformCurrency(v.WAT_OUT)
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.WATSummaryOverall.length - 1
            this.JsonFields = this.WATSummaryOverall.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.WATSummaryOverall.map(a => {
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
        .getReportUserAccessLogs({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.employeeTitle = typeof v.employeeTitle !== 'object' ? v.employeeTitle : ''
              v.acctCreationDateTime =
                typeof v.acctCreationDateTime !== 'object' ? v.acctCreationDateTime : ''
              v.lastLoginDateTime =
                typeof v.lastLoginDateTime !== 'object' ? v.lastLoginDateTime : ''
              v.lastPasswordChangeDateTime =
                typeof v.lastPasswordChangeDateTime !== 'object' ? v.lastPasswordChangeDateTime : ''
              v.accountStatusChangeDate =
                typeof v.accountStatusChangeDate !== 'object' ? v.accountStatusChangeDate : ''
              v.accountStatus = typeof v.accountStatus !== 'object' ? v.accountStatus : ''
              v.userGroup = typeof v.userGroup !== 'object' ? v.userGroup : ''

              v.name = `${v.firstName} ${v.lastName}`
              v.accountStatus = v.accountStatus == 'A' ? 'Active' : 'Deactivated'
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.UserAccessLogs.length - 1
            this.JsonFields = this.UserAccessLogs.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.UserAccessLogs.map(a => {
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
        .getReportEL({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.alterationUserId = typeof v.alterationUserId !== 'object' ? v.alterationUserId : ''
              v.dataAlterationType =
                typeof v.dataAlterationType !== 'object' ? v.dataAlterationType : ''
              v.dataAlterationLog =
                typeof v.dataAlterationLog !== 'object' ? v.dataAlterationLog : ''
              v.dataValueBeforeAlteration =
                typeof v.dataValueBeforeAlteration !== 'object' ? v.dataValueBeforeAlteration : ''
              v.dataValueAfterAlteration =
                typeof v.dataValueAfterAlteration !== 'object' ? v.dataValueAfterAlteration : ''
              v.logTimeStamp = typeof v.logTimeStamp !== 'object' ? v.logTimeStamp : ''
              v.alterationOwner = typeof v.alterationOwner !== 'object' ? v.alterationOwner : ''
              return v
            })
            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.EL.length - 1
            this.JsonFields = this.EL.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.EL.map(a => {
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
    } else if (this.tabSelected === '14') {
      this.report
        .getPlayerActivityReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
            type:
              this.currentTab === 1
                ? 'DAILY_REPORT'
                : this.currentTab === 2
                ? 'SUMMARY'
                : this.currentTab === 3
                ? 'DETAILED'
                : 'CONSOLIDATED',
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            if (this.currentTab === 1) {
              let tmpData = data.data
              this.JsonTable = data.data.map(v => {
                // if data retrieved is object, return to 0
                v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
                v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
                v.playerCardNumber =
                  typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
                v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
                v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
                v.beginningBalance = this.misc.transformCurrency(v.beginningBalance)
                v.endingBalance = this.misc.transformCurrency(v.endingBalance)
                v.deposits = this.misc.transformCurrency(v.deposits)
                v.withdrawals = this.misc.transformCurrency(v.withdrawals)
                v.cashIn = this.misc.transformCurrency(v.cashIn)
                v.cashOut = this.misc.transformCurrency(v.cashOut)
                v.adjustments = this.misc.transformCurrency(v.adjustments)

                v.gt_adjustment = this.misc.transformCurrency(v.grandTotal_adjustments)
                v.gt_beg_bal = this.misc.transformCurrency(v.grandTotal_beginningBalance)
                v.gt_cin = this.misc.transformCurrency(v.grandTotal_cashIn)
                v.gt_cout = this.misc.transformCurrency(v.grandTotal_cashOut)
                v.gt_deposits = this.misc.transformCurrency(v.grandTotal_deposits)
                v.gt_end_bal = this.misc.transformCurrency(v.grandTotal_endingBalance)
                v.gt_withdrawals = this.misc.transformCurrency(v.grandTotal_withdrawals)

                return v
              })
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              // if has grand total return true
              this.has_gt = true
              this.padding = 6
              this.footerpadding = this.Player_Activity.length - 1
              this.loadingJson = false
              this.downloading = false

              this.JsonFields = this.Player_Activity.map(a => {
                return a.title
              })
              this.newJsonTable = this.JsonTable.slice(0, -1)
              this.newJsonTable.forEach(element => {
                this.JsonData += this.Player_Activity.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            } else if (this.currentTab === 2) {
              this.JsonTable = [
                {
                  CATEGORY: 'Total Deposit from Funding Source',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalCashIn.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalCashIn.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalCashIn.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashIn.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalCashIn.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashIn.MONTH_TO_DATE_TOTALS),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashIn.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalCashIn.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashIn.PREVIOUS_YEAR_TOTALS),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashIn.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalCashIn.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashIn.YEAR_TO_DATE_TOTALS),
                },
                {
                  CATEGORY: 'Total Withdrawals to Gaming Activity',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalCashOut.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalCashOut.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalCashOut.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashOut.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalCashOut.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashOut.MONTH_TO_DATE_TOTALS),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashOut.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalCashOut.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashOut.PREVIOUS_YEAR_TOTALS),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashOut.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalCashOut.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashOut.YEAR_TO_DATE_TOTALS),
                },
                {
                  CATEGORY: 'Total Deposit from Gaming Activity',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalDeposits.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalDeposits.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalDeposits.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalDeposits.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalDeposits.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalDeposits.MONTH_TO_DATE_TOTALS),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalDeposits.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalDeposits.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalDeposits.PREVIOUS_YEAR_TOTALS),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalDeposits.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalDeposits.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalDeposits.YEAR_TO_DATE_TOTALS),
                },
                {
                  CATEGORY: 'Total Withdrawals to Funding Source',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalWithdrawals.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalWithdrawals.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalWithdrawals.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalWithdrawals.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalWithdrawals.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalWithdrawals.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalWithdrawals.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalWithdrawals.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalWithdrawals.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalWithdrawals.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalWithdrawals.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalWithdrawals.YEAR_TO_DATE_TOTALS,
                      ),
                },
                {
                  CATEGORY: 'Total Adjustments',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalAdjustments.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalAdjustments.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalAdjustments.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalAdjustments.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalAdjustments.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalAdjustments.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalAdjustments.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalAdjustments.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalAdjustments.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalAdjustments.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalAdjustments.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalAdjustments.YEAR_TO_DATE_TOTALS,
                      ),
                },
              ]

              this.loadingJson = false
              this.downloading = false
              this.footerpadding = this.reportSummary.length - 1

              this.JsonFields = this.reportSummary.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.reportSummary.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            } else if (this.currentTab === 3) {
              this.report_id = '14.3'
              let tmpData = data.data
              this.JsonTable = data.data.map(v => {
                v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
                v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
                v.fundingSource = typeof v.fundingSource !== 'object' ? v.fundingSource : ''
                v.fundingDestination =
                  typeof v.fundingDestination !== 'object' ? v.fundingDestination : ''
                v.transactionId = typeof v.transactionId !== 'object' ? v.transactionId : ''
                v.walletTransactionId =
                  typeof v.walletTransactionId !== 'object' ? v.walletTransactionId : ''
                v.cmsTransactionId =
                  typeof v.cmsTransactionId !== 'object' ? v.cmsTransactionId : ''
                v.playerCardNumber =
                  typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
                v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
                v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
                v.gamingDeviceId = typeof v.gamingDeviceId !== 'object' ? v.gamingDeviceId : ''
                v.transactionDateTime =
                  typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
                v.openingBalance = typeof v.openingBalance !== 'object' ? v.openingBalance : 0
                v.depositFromFundingSource =
                  typeof v.depositFromFundingSource !== 'object' ? v.depositFromFundingSource : 0
                v.withdrawalsToGamingActivity =
                  typeof v.withdrawalsToGamingActivity !== 'object'
                    ? v.withdrawalsToGamingActivity
                    : 0
                v.depositFromGamingActivity =
                  typeof v.depositFromGamingActivity !== 'object' ? v.depositFromGamingActivity : 0
                v.withdrawalsToFundingSource =
                  typeof v.withdrawalsToFundingSource !== 'object'
                    ? v.withdrawalsToFundingSource
                    : 0
                v.adjustments = typeof v.adjustments !== 'object' ? v.adjustments : 0
                v.closingBalance = typeof v.closingBalance !== 'object' ? v.closingBalance : 0

                v.openingBalance = this.misc.transformCurrency(v.openingBalance)
                v.depositFromGamingActivity = this.misc.transformCurrency(
                  v.depositFromGamingActivity,
                )
                v.withdrawalsToFundingSource = this.misc.transformCurrency(
                  v.withdrawalsToFundingSource,
                )
                v.depositFromFundingSource = this.misc.transformCurrency(v.depositFromFundingSource)
                v.withdrawalsToGamingActivity = this.misc.transformCurrency(
                  v.withdrawalsToGamingActivity,
                )
                v.adjustments = this.misc.transformCurrency(v.adjustments)
                v.closingBalance = this.misc.transformCurrency(v.closingBalance)
                v.processedBy = v.playerCardNumber ? v.processedBy || 'SYSTEM' : ''

                v.gt_adjustment = this.misc.transformCurrency(v.grandTotal_adjustments)
                v.gt_beg_bal = this.misc.transformCurrency(v.grandTotal_beginningBalance)
                v.gt_cin = this.misc.transformCurrency(v.grandTotal_withdrawalsToGamingActivity)
                v.gt_cout = this.misc.transformCurrency(v.grandTotal_depositFromGamingActivity)
                v.gt_deposits = this.misc.transformCurrency(v.grandTotal_depositFromFundingSource)
                v.gt_end_bal = this.misc.transformCurrency(v.grandTotal_endingBalance)
                v.gt_withdrawals = this.misc.transformCurrency(
                  v.grandTotal_withdrawalsToFundingSource,
                )

                return v
              })
              this.JsonTable = this.JsonTable.slice(0, this.JsonTable.length - 1)
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              // if has grand total return true
              this.has_gt = true
              this.padding = 11
              this.footerpadding = this.playerActivityDetailed.length - 1

              this.loadingJson = false
              this.downloading = false

              this.JsonFields = this.playerActivityDetailed.map(a => {
                return a.title
              })
              this.newJsonTable = this.JsonTable.slice(0, -1)
              this.newJsonTable.forEach(element => {
                this.JsonData += this.playerActivityDetailed.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            } else if (this.currentTab === 4) {
              this.report_id = '14.4'
              let tmpData = data.data
              this.JsonTable = data.data.map(v => {
                v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
                v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
                v.fundingSource = typeof v.fundingSource !== 'object' ? v.fundingSource : ''
                v.fundingDestination =
                  typeof v.fundingDestination !== 'object' ? v.fundingDestination : ''
                v.internalTransactionId =
                  typeof v.internalTransactionId !== 'object' ? v.internalTransactionId : ''
                v.transactionId = typeof v.transactionId !== 'object' ? v.transactionId : ''
                v.playerCardNumber =
                  typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
                v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
                v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
                v.gamingDeviceId = typeof v.gamingDeviceId !== 'object' ? v.gamingDeviceId : ''
                v.transactionDateTime =
                  typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
                v.openingBalance = typeof v.openingBalance !== 'object' ? v.openingBalance : 0
                v.adjustments = typeof v.adjustments !== 'object' ? v.adjustments : 0
                v.closingBalance = typeof v.closingBalance !== 'object' ? v.closingBalance : 0

                v.openingBalance = this.misc.transformCurrency(v.openingBalance)
                v.depositToGamingActivity = this.misc.transformCurrency(v.depositToGamingActivity)
                v.withdrawalsToFundingSource = this.misc.transformCurrency(
                  v.withdrawalsToFundingSource,
                )
                v.adjustments = this.misc.transformCurrency(v.adjustments)
                v.closingBalance = this.misc.transformCurrency(v.closingBalance)
                v.processedBy = v.playerCardNumber ? v.processedBy || 'SYSTEM' : ''

                v.gt_adjustment = this.misc.transformCurrency(v.grandTotal_adjustments)
                v.gt_beg_bal = this.misc.transformCurrency(v.grandTotal_beginningBalance)
                v.gt_cin = this.misc.transformCurrency(v.grandTotal_withdrawalsToGamingActivity)
                v.gt_cout = this.misc.transformCurrency(v.grandTotal_depositFromGamingActivity)
                v.gt_deposits = this.misc.transformCurrency(v.grandTotal_depositToGamingActivity)
                v.gt_end_bal = this.misc.transformCurrency(v.grandTotal_endingBalance)
                v.gt_withdrawals = this.misc.transformCurrency(
                  v.grandTotal_withdrawalsToFundingSource,
                )

                return v
              })
              this.JsonTable = this.JsonTable.slice(0, this.JsonTable.length - 1)
              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              // if has grand total return true
              this.has_gt = true
              this.padding = 9
              this.footerpadding = this.playerActivityConsolidated.length - 1

              this.loadingJson = false
              this.downloading = false

              this.JsonFields = this.playerActivityConsolidated.map(a => {
                return a.title
              })
              this.newJsonTable = this.JsonTable.slice(0, -1)
              this.newJsonTable.forEach(element => {
                this.JsonData += this.playerActivityConsolidated.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            }
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '15') {
      this.report
        .getReportLiabilityNew({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
            type: this.currentTab === 1 ? 'DETAILED' : 'SUMMARY',
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            if (this.currentTab === 1) {
              let tmpData = data.data
              this.JsonTable = data.data.map(v => {
                // if data retrieved is object, return to 0
                v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
                v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
                v.playerCardNumber =
                  typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
                v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
                v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
                v.transactionNumber =
                  typeof v.transactionNumber !== 'object' ? v.transactionNumber : 0
                v.wageringInstrumentType =
                  typeof v.wageringInstrumentType !== 'object' ? v.wageringInstrumentType : ''
                v.totalCashlessIn = typeof v.totalCashlessIn !== 'object' ? v.totalCashlessIn : 0
                v.totalCashlessOut = typeof v.totalCashlessOut !== 'object' ? v.totalCashlessOut : 0
                v.transactionDateTime =
                  typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''

                v.totalCashlessIn = this.misc.transformCurrency(v.totalCashlessIn)
                v.totalCashlessOut = this.misc.transformCurrency(v.totalCashlessOut)

                v.gt_cin = this.misc.transformCurrency(v.grandTotal_cashlessIn)
                v.gt_cout = this.misc.transformCurrency(v.grandTotal_cashlessOut)
                return v
              })

              this.grand_total = tmpData.slice(tmpData.length - 1)[0]
              // if has grand total return true
              this.has_gt = true
              this.padding = 8
              this.footerpadding = this.liabilityNew.length - 1

              this.loadingJson = false
              this.downloading = false

              this.JsonFields = this.liabilityNew.map(a => {
                return a.title
              })
              this.newJsonTable = this.JsonTable.slice(0, -1)
              this.newJsonTable.forEach(element => {
                this.JsonData += this.liabilityNew.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            } else if (this.currentTab === 2) {
              this.JsonTable = [
                {
                  CATEGORY: 'Beginning Cashless Liability (Prior Day)',
                  CURRENT_DAY_TOTAL: isNaN(
                    data.data[0].beginningCashlessLiability.CURRENT_DAY_TOTAL,
                  )
                    ? data.data[0].beginningCashlessLiability.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(
                        data.data[0].beginningCashlessLiability.CURRENT_DAY_TOTAL,
                      ),
                  MONTH_TO_DATE_TOTALS: isNaN(
                    data.data[0].beginningCashlessLiability.MONTH_TO_DATE_TOTALS,
                  )
                    ? data.data[0].beginningCashlessLiability.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].beginningCashlessLiability.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(
                    data.data[0].beginningCashlessLiability.PREVIOUS_YEAR_TOTALS,
                  )
                    ? data.data[0].beginningCashlessLiability.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].beginningCashlessLiability.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(
                    data.data[0].beginningCashlessLiability.YEAR_TO_DATE_TOTALS,
                  )
                    ? data.data[0].beginningCashlessLiability.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].beginningCashlessLiability.YEAR_TO_DATE_TOTALS,
                      ),
                },
                {
                  CATEGORY: 'Total Cashless-In',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalCashlessIn.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalCashlessIn.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalCashlessIn.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS),
                },
                {
                  CATEGORY: 'Total Cashless-Out',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].totalCashlessOut.CURRENT_DAY_TOTAL)
                    ? data.data[0].totalCashlessOut.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(data.data[0].totalCashlessOut.CURRENT_DAY_TOTAL),
                  MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS)
                    ? data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashlessOut.PREVIOUS_YEAR_TOTALS)
                    ? data.data[0].totalCashlessOut.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalCashlessOut.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS)
                    ? data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS,
                      ),
                },
                {
                  CATEGORY: 'Ending Cashless Liability',
                  CURRENT_DAY_TOTAL: isNaN(data.data[0].endingCashlessLiability.CURRENT_DAY_TOTAL)
                    ? data.data[0].endingCashlessLiability.CURRENT_DAY_TOTAL
                    : this.misc.transformCurrency(
                        data.data[0].endingCashlessLiability.CURRENT_DAY_TOTAL,
                      ),
                  MONTH_TO_DATE_TOTALS: isNaN(
                    data.data[0].endingCashlessLiability.MONTH_TO_DATE_TOTALS,
                  )
                    ? data.data[0].endingCashlessLiability.MONTH_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].endingCashlessLiability.MONTH_TO_DATE_TOTALS,
                      ),
                  PREVIOUS_YEAR_TOTALS: isNaN(
                    data.data[0].endingCashlessLiability.PREVIOUS_YEAR_TOTALS,
                  )
                    ? data.data[0].endingCashlessLiability.PREVIOUS_YEAR_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].endingCashlessLiability.PREVIOUS_YEAR_TOTALS,
                      ),
                  YEAR_TO_DATE_TOTALS: isNaN(
                    data.data[0].endingCashlessLiability.YEAR_TO_DATE_TOTALS,
                  )
                    ? data.data[0].endingCashlessLiability.YEAR_TO_DATE_TOTALS
                    : this.misc.transformCurrency(
                        data.data[0].endingCashlessLiability.YEAR_TO_DATE_TOTALS,
                      ),
                },
              ]

              this.loadingJson = false
              this.downloading = false
              this.footerpadding = this.reportSummary.length - 1
              this.JsonFields = this.reportSummary.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.reportSummary.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            }
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '16') {
      this.report
        .getReportWatInRecon({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.deviceID = typeof v.deviceID !== 'object' ? v.deviceID : ''
              v.wat_out_device = typeof v.wat_out_device !== 'object' ? v.wat_out_device : 0
              v.wat_out_system = typeof v.wat_out_system !== 'object' ? v.wat_out_system : 0
              v.variance = typeof v.variance !== 'object' ? v.variance : 0
              v.variancePctg = typeof v.variancePctg !== 'object' ? v.variancePctg : 0
              v.total_wat_in_out_device =
                typeof v.total_wat_in_out_device !== 'object' ? v.total_wat_in_out_device : 0
              v.total_wat_in_out_system =
                typeof v.total_wat_in_out_system !== 'object' ? v.total_wat_in_out_system : 0
              v.total_variance = typeof v.total_variance !== 'object' ? v.total_variance : 0
              v.total_variancePctg =
                typeof v.total_variancePctg !== 'object' ? v.total_variancePctg : 0

              v.wat_out_device = this.misc.transformCurrency(v.wat_out_device)
              v.wat_out_system = this.misc.transformCurrency(v.wat_out_system)
              v.variance = this.misc.transformCurrency(v.variance)
              v.variancePctg = this.misc.transformPercent(v.variancePctg)
              v.total_wat_in_out_device = this.misc.transformCurrency(v.total_wat_in_out_device)
              v.total_wat_in_out_system = this.misc.transformCurrency(v.total_wat_in_out_system)
              v.total_variance = this.misc.transformCurrency(v.total_variance)
              v.total_variancePctg = this.misc.transformPercent(v.total_variancePctg)
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = true
            this.padding = 1

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.WATInOutRecon.length - 1
            this.JsonFields = this.WATInOutRecon.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.WATInOutRecon.map(a => {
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
        .getReportWatOutRecon({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.deviceID = typeof v.deviceID !== 'object' ? v.deviceID : ''
              v.wat_in_device = typeof v.wat_in_device !== 'object' ? v.wat_in_device : 0
              v.wat_in_system = typeof v.wat_in_system !== 'object' ? v.wat_in_system : 0
              v.variance = typeof v.variance !== 'object' ? v.variance : 0
              v.variancePctg = typeof v.variancePctg !== 'object' ? v.variancePctg : 0
              v.total_wat_in_out_device =
                typeof v.total_wat_in_out_device !== 'object' ? v.total_wat_in_out_device : 0
              v.total_wat_in_out_system =
                typeof v.total_wat_in_out_system !== 'object' ? v.total_wat_in_out_system : 0
              v.total_variance = typeof v.total_variance !== 'object' ? v.total_variance : 0
              v.total_variancePctg =
                typeof v.total_variancePctg !== 'object' ? v.total_variancePctg : 0

              v.wat_in_device = this.misc.transformCurrency(v.wat_in_device)
              v.wat_in_system = this.misc.transformCurrency(v.wat_in_system)
              v.variance = this.misc.transformCurrency(v.variance)
              v.variancePctg = this.misc.transformPercent(v.variancePctg)
              v.total_wat_in_out_device = this.misc.transformCurrency(v.total_wat_in_out_device)
              v.total_wat_in_out_system = this.misc.transformCurrency(v.total_wat_in_out_system)
              v.total_variance = this.misc.transformCurrency(v.total_variance)
              v.total_variancePctg = this.misc.transformPercent(v.total_variancePctg)
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = true
            this.padding = 1

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.WATOutRecon.length - 1
            this.JsonFields = this.WATOutRecon.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.WATOutRecon.map(a => {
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
        .getReportFailedTransactions({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
              v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.failedTransReason =
                typeof v.failedTransReason !== 'object' ? `"${v.failedTransReason}"` : ''
              v.failedTransDesc = typeof v.failedTransDesc !== 'object' ? v.failedTransDesc : ''
              v.attemptCount = typeof v.attemptCount !== 'object' ? v.attemptCount : ''
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.SMIB_ID = typeof v.SMIB_ID !== 'object' ? v.SMIB_ID : ''
              v.failedTransAmount =
                typeof v.failedTransAmount !== 'object' ? v.failedTransAmount : 0
              v.deviceId = typeof v.deviceId !== 'object' ? v.deviceId : ''

              v.failedTransAmount = this.misc.transformCurrency(v.failedTransAmount)
              v.grandTotal_Amount = this.misc.transformCurrency(v.grandTotal_Amount)
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            this.grand_total = {
              ...this.grand_total,
              total: this.report_total.toString(),
            }

            // if has grand total return true
            this.has_gt = true
            this.padding = 7
            this.footerpadding = this.failedTransactions.length - 1
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.failedTransactions.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.failedTransactions.map(a => {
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
      this.report
        .getReportSystemErrorsandExceptions({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
              v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.deviceId = typeof v.deviceId !== 'object' ? v.deviceId : ''
              v.transactionId = typeof v.transactionId !== 'object' ? v.transactionId : ''
              v.errorType = typeof v.errorType !== 'object' ? v.errorType : ''
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.SMIB_ID = typeof v.SMIB_ID !== 'object' ? v.SMIB_ID : ''
              v.errorDesc = typeof v.errorDesc !== 'object' ? v.errorDesc : 0
              v.attemptCount = typeof v.attemptCount !== 'object' ? v.attemptCount : ''

              return v
            })
            // this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            // this.has_gt = true
            this.padding = 1

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.System_Errors_Exceptions.length - 1
            this.JsonFields = this.System_Errors_Exceptions.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.System_Errors_Exceptions.map(a => {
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
    } else if (this.tabSelected === '20') {
      this.report
        .getReportAuditTrail({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
              v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.transactionType = typeof v.transactionType !== 'object' ? v.transactionType : ''
              v.deviceId = typeof v.deviceId !== 'object' ? v.deviceId : ''
              v.cashierId = typeof v.cashierId !== 'object' ? v.cashierId : ''
              v.sourceType = v.sourceType
              v.adjustmentDateTime =
                typeof v.adjustmentDateTime !== 'object' ? v.adjustmentDateTime : ''
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.failedTransAmount =
                typeof v.failedTransAmount !== 'object' ? v.failedTransAmount : 0
              v.deviceId = typeof v.deviceId !== 'object' ? v.deviceId : ''
              v.reason = typeof v.reason !== 'object' ? `"${v.reason}"` : ''

              v.prevTotal_Amount = this.misc.transformCurrency(v.prevTotal_Amount)
              v.adjustedTotal_Amount = this.misc.transformCurrency(v.adjustedTotal_Amount)
              v.finalTotal_Amount = this.misc.transformCurrency(v.finalTotal_Amount)

              v.prevTransactionValue = this.misc.transformCurrency(v.prevTransactionValue)
              v.adjustedTransactionValue = this.misc.transformCurrency(v.adjustedTransactionValue)
              v.finalTransactionValue = this.misc.transformCurrency(v.finalTransactionValue)
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = true
            this.padding = 12
            this.footerpadding = this.AuditTrailReport.length - 1
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.AuditTrailReport.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.AuditTrailReport.map(a => {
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
    } else if (this.tabSelected === '21') {
      this.report
        .getReportCME({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = [
              {
                CATEGORY: 'Previous Month Liability Balance',
                MONTH_TO_DATE_TOTALS: isNaN(
                  data.data[0].prevMonthLiabilityBalance.MONTH_TO_DATE_TOTALS,
                )
                  ? data.data[0].prevMonthLiabilityBalance.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].prevMonthLiabilityBalance.MONTH_TO_DATE_TOTALS,
                    ),
                YEAR_TO_DATE_TOTALS: isNaN(
                  data.data[0].prevMonthLiabilityBalance.YEAR_TO_DATE_TOTALS,
                )
                  ? data.data[0].prevMonthLiabilityBalance.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].prevMonthLiabilityBalance.YEAR_TO_DATE_TOTALS,
                    ),
                PREVIOUS_YEAR_TOTALS: isNaN(
                  data.data[0].prevMonthLiabilityBalance.PREVIOUS_YEAR_TOTALS,
                )
                  ? data.data[0].prevMonthLiabilityBalance.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].prevMonthLiabilityBalance.PREVIOUS_YEAR_TOTALS,
                    ),
              },
              {
                CATEGORY: 'Total Cashless Wagered In',
                MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS)
                  ? data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessIn.MONTH_TO_DATE_TOTALS),
                YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS)
                  ? data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessIn.YEAR_TO_DATE_TOTALS),
                PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS)
                  ? data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS),
              },
              {
                CATEGORY: 'Total Cashless Wagered Out',
                MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS)
                  ? data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessOut.MONTH_TO_DATE_TOTALS),
                YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS)
                  ? data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessOut.YEAR_TO_DATE_TOTALS),
                PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCashlessOut.PREVIOUS_YEAR_TOTALS)
                  ? data.data[0].totalCashlessOut.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(data.data[0].totalCashlessIn.PREVIOUS_YEAR_TOTALS),
              },
              {
                CATEGORY: 'Total Liability to the Casino ',
                MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalCasinoLiability.MONTH_TO_DATE_TOTALS)
                  ? data.data[0].totalCasinoLiability.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCasinoLiability.MONTH_TO_DATE_TOTALS,
                    ),
                YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalCasinoLiability.YEAR_TO_DATE_TOTALS)
                  ? data.data[0].totalCasinoLiability.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCasinoLiability.YEAR_TO_DATE_TOTALS,
                    ),
                PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalCasinoLiability.PREVIOUS_YEAR_TOTALS)
                  ? data.data[0].totalCasinoLiability.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCasinoLiability.PREVIOUS_YEAR_TOTALS,
                    ),
              },
              {
                CATEGORY: 'Total Liability to the Patrons',
                MONTH_TO_DATE_TOTALS: isNaN(data.data[0].totalPatronLiability.MONTH_TO_DATE_TOTALS)
                  ? data.data[0].totalPatronLiability.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalPatronLiability.MONTH_TO_DATE_TOTALS,
                    ),
                YEAR_TO_DATE_TOTALS: isNaN(data.data[0].totalPatronLiability.YEAR_TO_DATE_TOTALS)
                  ? data.data[0].totalPatronLiability.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalPatronLiability.YEAR_TO_DATE_TOTALS,
                    ),
                PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].totalPatronLiability.PREVIOUS_YEAR_TOTALS)
                  ? data.data[0].totalPatronLiability.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalPatronLiability.PREVIOUS_YEAR_TOTALS,
                    ),
              },
              {
                CATEGORY: 'Grand Total Cashless Transactions',
                MONTH_TO_DATE_TOTALS: isNaN(
                  data.data[0].totalCashlessTransaction.MONTH_TO_DATE_TOTALS,
                )
                  ? data.data[0].totalCashlessTransaction.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCashlessTransaction.MONTH_TO_DATE_TOTALS,
                    ),
                YEAR_TO_DATE_TOTALS: isNaN(
                  data.data[0].totalCashlessTransaction.YEAR_TO_DATE_TOTALS,
                )
                  ? data.data[0].totalCashlessTransaction.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCashlessTransaction.YEAR_TO_DATE_TOTALS,
                    ),
                PREVIOUS_YEAR_TOTALS: isNaN(
                  data.data[0].totalCashlessTransaction.PREVIOUS_YEAR_TOTALS,
                )
                  ? data.data[0].totalCashlessTransaction.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].totalCashlessTransaction.PREVIOUS_YEAR_TOTALS,
                    ),
              },
              {
                CATEGORY: 'Grand Total-Net Cashless Liability',
                MONTH_TO_DATE_TOTALS: isNaN(data.data[0].netCashlessLiability.MONTH_TO_DATE_TOTALS)
                  ? data.data[0].netCashlessLiability.MONTH_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].netCashlessLiability.MONTH_TO_DATE_TOTALS,
                    ),
                YEAR_TO_DATE_TOTALS: isNaN(data.data[0].netCashlessLiability.YEAR_TO_DATE_TOTALS)
                  ? data.data[0].netCashlessLiability.YEAR_TO_DATE_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].netCashlessLiability.YEAR_TO_DATE_TOTALS,
                    ),
                PREVIOUS_YEAR_TOTALS: isNaN(data.data[0].netCashlessLiability.PREVIOUS_YEAR_TOTALS)
                  ? data.data[0].netCashlessLiability.PREVIOUS_YEAR_TOTALS
                  : this.misc.transformCurrency(
                      data.data[0].netCashlessLiability.PREVIOUS_YEAR_TOTALS,
                    ),
              },
            ]

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.CashlessMonthEnd.length - 1
            this.JsonFields = this.CashlessMonthEnd.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.CashlessMonthEnd.map(a => {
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
        .getCashierTransactionReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
              v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
              v.cashierId = typeof v.cashierId !== 'object' ? v.cashierId : 0
              v.cashierName = typeof v.cashierName !== 'object' ? v.cashierName : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.transactionDetails =
                typeof v.transactionDetails !== 'object' ? v.transactionDetails : ''
              v.transactionType = typeof v.transactionType !== 'object' ? v.transactionType : ''
              v.debit = this.misc.transformCurrency(v.debit)
              v.credit = this.misc.transformCurrency(v.credit)
              v.transactionTotal = this.misc.transformCurrency(v.transactionTotal)
              v.debit_Total = this.misc.transformCurrency(v.debit_Total)
              v.credit_Total = this.misc.transformCurrency(v.credit_Total)
              v.transaction_Total = this.misc.transformCurrency(v.transaction_Total)

              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = true
            this.padding = 10

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.CashierTransactionReport.length - 1
            this.JsonFields = this.CashierTransactionReport.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.CashierTransactionReport.map(a => {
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
    } else if (this.tabSelected === '23') {
      this.report
        .getCashierSummaryReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
            type: this.currentTab === 1 ? 'SUMMARY' : 'OVERALL',
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            if (this.currentTab === 1) {
              let tmpData = data.data
              this.JsonTable = data.data.map(v => {
                // if data retrieved is object, return to 0
                v.cashierId = typeof v.cashierId !== 'object' ? v.cashierId : ''
                v.cashierName = typeof v.cashierName !== 'object' ? v.cashierName : ''
                v.cashier_transactionTotal = this.misc.transformCurrency(v.cashier_transactionTotal)
                v.cashier_totalDebit = this.misc.transformCurrency(v.cashier_totalDebit)
                v.cashier_totalCredit = this.misc.transformCurrency(v.cashier_totalCredit)
                return v
              })
              this.exesrow = true
              this.loadingJson = false
              this.downloading = false
              this.footerpadding = this.CashierSummary.length - 1
              this.JsonFields = this.CashierSummary.map(a => {
                return a.title
              })
              this.newJsonTable = this.JsonTable.slice(0, -1)
              this.newJsonTable.forEach(element => {
                this.JsonData += this.CashierSummary.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
            } else if (this.currentTab === 2) {
              this.JsonTable = this.filtered_latest_data.data.map(res => {
                return res
              })
              this.exesrow = false
              this.loadingJson = false
              this.downloading = false
              this.footerpadding = this.CashierSummaryOverall.length - 1
              this.JsonFields = this.CashierSummaryOverall.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData +=
                  element.CATEGORY +
                  ',' +
                  `"${element.CURRENT_DAY_TOTAL}"` +
                  ',' +
                  `"${element.MONTH_TO_DATE_TOTALS}"` +
                  ',' +
                  `"${element.YEAR_TO_DATE_TOTALS}"` +
                  ',' +
                  `"${element.PREVIOUS_YEAR_TOTALS}"` +
                  ','
                this.JsonData += '\n'
              })
            }
            this.printCSV(title, pdf)
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '24') {
      this.report
        .getLimitActivityReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.playerId = typeof v.playerId !== 'object' ? v.playerId : ''
              v.prevDaily = this.misc.transformCurrency(v.prevDaily)
              v.newDaily = this.misc.transformCurrency(v.newDaily)
              v.prevWeekly = this.misc.transformCurrency(v.prevWeekly)
              v.newWeekly = this.misc.transformCurrency(v.newWeekly)
              v.prevMonthly = this.misc.transformCurrency(v.prevMonthly)
              v.newMonthly = this.misc.transformCurrency(v.newMonthly)
              return v
            })
            // this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            // this.has_gt = true
            this.padding = 10

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.LimitActivityReport.length - 1
            this.JsonFields = this.LimitActivityReport.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.LimitActivityReport.map(a => {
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
    } else if (this.tabSelected === '25') {
      this.report
        .getPlayerStatusReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.playerId = typeof v.playerId !== 'object' ? v.playerId : ''
              v.prevStatus = typeof v.prevStatus !== 'object' ? v.prevStatus : ''
              v.newStatus = typeof v.newStatus !== 'object' ? v.newStatus : ''
              v.changeType = typeof v.changeType !== 'object' ? v.changeType : ''
              v.timeStamp = typeof v.timeStamp !== 'object' ? v.timeStamp : ''
              v.updateBy = typeof v.updateBy !== 'object' ? v.updateBy : ''
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = false
            this.padding = 10

            this.loadingJson = false
            this.downloading = false
            this.footerpadding =
              this.metadata.client != 'lnw'
                ? this.playerStatusChange.length - 1
                : this.DirectplayerStatusChange.length - 1
            if (this.metadata.client != 'lnw') {
              this.JsonFields = this.playerStatusChange.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.playerStatusChange.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
              this.printCSV(title, pdf)
            } else {
              this.JsonFields = this.DirectplayerStatusChange.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.DirectplayerStatusChange.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
              this.printCSV(title, pdf)
            }
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '26') {
      this.report
        .getPatronInfoReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            this.accountIds = []
            this.accountIdsCount = []
            this.report_id = '26.2'
            let count = 1
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.accountId = typeof v.accountId !== 'object' ? v.accountId : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.transactionId = typeof v.transactionId !== 'object' ? v.transactionId : ''
              v.transactionDate = typeof v.transactionDate !== 'object' ? v.transactionDate : ''
              v.cashTransactionAmount =
                typeof v.cashTransactionAmount !== 'object' ? v.cashTransactionAmount : ''
              v.transactionType = typeof v.transactionType !== 'object' ? v.transactionType : ''
              v.Client = typeof v.Client !== 'object' ? v.Client : ''
              v.clientId = typeof v.clientId !== 'object' ? v.clientId : ''
              v.currentBalance = typeof v.currentBalance !== 'object' ? v.currentBalance : ''
              v.transactionReason =
                typeof v.transactionReason !== 'object' ? v.transactionReason : ''

              v.cashTransactionAmount = this.misc.transformCurrency(v.cashTransactionAmount)
              v.currentBalance = this.misc.transformCurrency(v.currentBalance)

              if (this.accountIds.indexOf(v.accountId) == -1) {
                count = 1
                this.accountIds.push(v.accountId)
                v.show = true
              } else {
                this.accountIdsCount[this.accountIds.indexOf(v.accountId)] = ++count
                v.show = false
                v.accountId = ''
              }
              return v
            })
            // if has grand total return true
            this.has_gt = false

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.patronInfo.length - 1
            this.JsonFields = this.patronInfo.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.patronInfo.map(a => {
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
    } else if (this.tabSelected === '27') {
      this.report
        .getExceededDailyTransferReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              // if data retrieved is object, return to 0
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.deviceId = typeof v.deviceId !== 'object' ? v.deviceId : ''
              v.status = v.status == 'F' ? 'Failed' : v.status == 'V' ? 'Voided' : 'Success'
              v.amount = this.misc.transformCurrency(v.amount)
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.attemptedTransfer = this.misc.transformCurrency(v.attemptedTransfer)
              v.reason = typeof v.reason !== 'object' ? v.reason : ''
              return v
            })
            // this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = false
            // this.padding = 10

            this.loadingJson = false
            this.downloading = false
            this.footerpadding =
              this.metadata.client != 'lnw'
                ? this.ExceededDailyTransferReport.length - 1
                : this.DirectExceededDailyTransferReport.length - 1

            if (this.metadata.client != 'lnw') {
              this.JsonFields = this.ExceededDailyTransferReport.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.ExceededDailyTransferReport.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
              this.printCSV(title, pdf)
            } else {
              this.JsonFields = this.DirectExceededDailyTransferReport.map(a => {
                return a.title
              })
              this.JsonTable.forEach(element => {
                this.JsonData += this.DirectExceededDailyTransferReport.map(a => {
                  return element[a.dataIndex]
                })
                this.JsonData += '\n'
              })
              this.printCSV(title, pdf)
            }
          },
          err => {
            this.notification.warning('Download Failed', `Please try again.`)
            this.downloading = false
          },
        )
    } else if (this.tabSelected === '28') {
      this.report
        .getCashierAdjustmentReport({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              v.propertyId = typeof v.propertyId !== 'object' ? v.propertyId : ''
              v.propertyName = typeof v.propertyName !== 'object' ? v.propertyName : ''
              v.playerCardNumber = typeof v.playerCardNumber !== 'object' ? v.playerCardNumber : ''
              v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
              v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
              v.paymentType = typeof v.paymentType !== 'object' ? v.paymentType : ''
              v.processedBy = typeof v.processedBy !== 'object' ? v.processedBy : ''
              v.approvedBy = typeof v.approvedBy !== 'object' ? v.approvedBy : ''
              v.transactionId = typeof v.transactionId !== 'object' ? v.transactionId : ''
              v.transactionDateTime =
                typeof v.transactionDateTime !== 'object' ? v.transactionDateTime : ''
              v.amount = this.misc.transformCurrency(v.amount)
              v.reason = typeof v.reason !== 'object' ? v.reason : ''
              return v
            })
            // this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = false
            // this.padding = 10

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.CashierAdjustmentReport.length - 1
            this.JsonFields = this.CashierAdjustmentReport.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.CashierAdjustmentReport.map(a => {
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
    } else if (this.tabSelected === '29') {
      this.report
        .getTransactionActivityReports({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              v.mobileNumber = typeof v.mobileNumber !== 'object' ? v.mobileNumber : ''
              v.mobileDeviceId = typeof v.mobileDeviceId !== 'object' ? v.mobileDeviceId : ''
              v.providerTransactionId =
                typeof v.providerTransactionId !== 'object'
                  ? pdf
                    ? v.providerTransactionId
                    : `="${v.providerTransactionId}"`
                  : ''
              v.fundingType = typeof v.fundingType !== 'object' ? v.fundingType : ''
              v.institutionName = typeof v.institutionName !== 'object' ? v.institutionName : ''
              v.accountNum = typeof v.accountNum !== 'object' ? v.accountNum : ''
              v.gameType = typeof v.gameType !== 'object' ? v.gameType : ''
              v.gameTranId = typeof v.gameTranId !== 'object' ? v.gameTranId : ''
              v.gameDeviceId = typeof v.gameDeviceId !== 'object' ? v.gameDeviceId : ''
              v.timeStamp = v.updatedTimeStamp != '' ? v.updatedTimeStamp : v.timeStamp
              v.internalTranId = typeof v.internalTranId !== 'object' ? v.internalTranId : ''
              v.amount = this.misc.transformCurrency(v.amount)
              v.grandTotal = this.misc.transformCurrency(v.grandTotal)
              v.status = v.status == 'F' ? 'Failed' : v.status == 'V' ? 'Voided' : 'Success'
              v.reason = typeof v.reason !== 'object' ? v.reason : ''
              v.processedBy = typeof v.processedBy !== 'object' ? v.processedBy : ''
              return v
            })

            let successTransactions = this.JsonTable.reduce((total: number, data: any) => {
              return data.status == 'Success'
                ? total + Number(data.amount.replace(/[$,]/g, ''))
                : total
            }, 0)
            let failedTransactions = this.JsonTable.reduce((total: number, data: any) => {
              return data.status == 'Failed'
                ? total + Number(data.amount.replace(/[$,]/g, ''))
                : total
            }, 0)
            successTransactions = this.misc.transformCurrency(successTransactions)
            failedTransactions = this.misc.transformCurrency(failedTransactions)

            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            this.grand_total.successTotal = successTransactions
            this.grand_total.failedTotal = failedTransactions
            // if has grand total return true
            this.has_gt = true
            this.padding = 11

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.TransactionActivityReports.length - 1
            this.JsonFields = this.TransactionActivityReports.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.TransactionActivityReports.map(a => {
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
    } else if (this.tabSelected === '30') {
      this.report
        .getFeeReports({
          payload: {
            limit: this.pageTotal,
            page: 1,
            options: this.options,
            sortColumn: this.sortField,
            sortType: this.sortOrder,
          },
        })
        .subscribe(
          async (data: any) => {
            this.report_total = data.total
            let tmpData = data.data
            this.JsonTable = data.data.map(v => {
              v.mobileNumber = typeof v.mobileNumber !== 'object' ? v.mobileNumber : ''
              v.mobileDeviceId = typeof v.mobileDeviceId !== 'object' ? v.mobileDeviceId : ''
              v.providerTransactionId =
                typeof v.providerTransactionId !== 'object'
                  ? pdf
                    ? v.providerTransactionId
                    : `="${v.providerTransactionId}"`
                  : ''
              v.fundingType = typeof v.fundingType !== 'object' ? v.fundingType : ''
              v.institutionName = typeof v.institutionName !== 'object' ? v.institutionName : ''
              v.accountNum = typeof v.accountNum !== 'object' ? v.accountNum : ''
              v.timeStamp = typeof v.timeStamp !== 'object' ? v.timeStamp : ''
              v.internalTranId = typeof v.internalTranId !== 'object' ? v.internalTranId : ''
              v.reason = typeof v.reason !== 'object' ? v.reason : ''
              v.processedBy = typeof v.processedBy !== 'object' ? v.processedBy : ''
              v.chargedTo = typeof v.chargedTo !== 'object' ? v.chargedTo : ''
              v.feeTotal = this.misc.transformCurrency(v.feeTotal)
              v.amount = this.misc.transformCurrency(v.amount)
              v.feeAmount = this.misc.transformCurrency(v.feeAmount)
              v.grandTotal = this.misc.transformCurrency(v.grandTotal)
              return v
            })
            this.grand_total = tmpData.slice(tmpData.length - 1)[0]
            // if has grand total return true
            this.has_gt = true
            this.padding = 8

            this.loadingJson = false
            this.downloading = false
            this.footerpadding = this.FeeReport.length - 1
            this.JsonFields = this.FeeReport.map(a => {
              return a.title
            })
            this.newJsonTable = this.JsonTable.slice(0, -1)
            this.newJsonTable.forEach(element => {
              this.JsonData += this.FeeReport.map(a => {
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
  formattedDate: any
  JsonToCSV(title, pdf?) {
    // Get the current date
    let currentDate = new Date()
    let year = currentDate.getFullYear()
    let month = String(currentDate.getMonth() + 1).padStart(2, '0')
    let day = String(currentDate.getDate()).padStart(2, '0')
    let formattedDate = `${year}-${month}-${day}`
    this.formattedDate = formattedDate

    if (this.tabSelected === '15') {
      title = this.currentTab === 1 ? 'Liability Detailed Report' : 'Liability Summary Report'
    } else if (this.tabSelected === '14') {
      title =
        this.currentTab === 1
          ? 'Player Activity Daily Report'
          : this.currentTab === 2
          ? 'Player Activity Summary Report'
          : this.currentTab === 3
          ? 'Player Activity Detailed Report'
          : 'Player Activity Detailed Report (Consolidated)'
    } else if (this.tabSelected === '23') {
      title = this.currentTab === 1 ? 'Cashier Summary Report' : 'Cashier Summary Report (Overall)'
    }
    this.downloading = true
    // this.setOptions()
    this.setJson(title, pdf)
  }

  doc_gen = ''

  updateDateTime() {
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY')
      .replace(/(-)/g, ' ')
  }

  getCutOff() {
    this.settingService.getLoginType().subscribe(async state => {
      let data = state.data
      if (data) {
        let cutoff = data
        cutoff.TimeStart =
          cutoff.TimeStart != '00:00:00' &&
          cutoff.TimeStart != '' &&
          cutoff.TimeStart != 'Invalid date'
            ? cutoff[3].pas_value
            : '00:00:00'
        cutoff.TimeEnd =
          cutoff.TimeEnd != '00:00:00' && cutoff.TimeEnd != '' && cutoff.TimeEnd != 'Invalid date'
            ? cutoff[4].pas_value
            : '00:00:00'
        cutoff.WeekTimeStart =
          cutoff.WeekTimeStart != '00:00:00' &&
          cutoff.WeekTimeStart != '' &&
          cutoff.WeekTimeStart != 'Invalid date'
            ? cutoff[7].pas_value
            : '00:00:00'
        cutoff.WeekTimeEnd =
          cutoff.WeekTimeEnd != '00:00:00' &&
          cutoff.WeekTimeEnd != '' &&
          cutoff.WeekTimeEnd != 'Invalid date'
            ? cutoff[8].pas_value
            : '00:00:00'
        cutoff.WeekDayStart = cutoff.WeekDayStart != '' ? cutoff[5].pas_value : ''
        cutoff.WeekDayEnd = cutoff.WeekDayEnd != '' ? cutoff[6].pas_value : ''

        this.reportDate.setTime({
          cutOffStartTime: cutoff.TimeStart,
          cutOffEndTime: cutoff.TimeEnd,
        })
      }
    })
  }
  period = ''
  printCSV(title, pdf?) {
    this.updateDateTime()
    let date = this.startDateExport == '1970-1-1' ? [] : [this.startDateExport, this.endDateExport]
    let date_format = 'MMMM-DD-YYYY'
    let startBase = date[0] ? moment(date[0]).format(date_format) : ''
    let endBase = date[1] ? moment(date[1]).format(date_format) : ''
    // const { start, end } = this.reportDate.cutOffDate(startBase, endBase)
    const comma = ','
    // let splitDays = this.reportDate.cutOffDate(moment(this.selected_day).format(date_format))
    this.period =
      date.length == 0
        ? ''
        : startBase && endBase
        ? startBase.replace(/(-)/g, ' ') + ' to ' + endBase.replace(/(-)/g, ' ')
        : ''

    if (
      (this.tabSelected == '23' && this.currentTab == 2) ||
      this.tabSelected == '21' ||
      (this.tabSelected == '14' && this.currentTab == 2)
    ) {
      this.period = this.period ? 'as of ' + this.period : ''
    }
    var csvStr = ''
    csvStr += 'Version Number: ' + this.version + '\n'
    csvStr += this.period ? 'Date/Time Period: ' + this.period + '\n' : ''
    csvStr += 'Document Generated: ' + this.doc_gen + '\n'
    csvStr += '\n'
    csvStr += title + '\n\n'

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (this.has_gt && this.grand_total) {
      csvStr += comma.repeat(this.padding - 1)
      if (this.tabSelected === '14' && this.currentTab === 1) {
        csvStr +=
          'Grand Total,' +
          this.grand_total.gt_beg_bal +
          ',' +
          this.grand_total.gt_deposits +
          ',' +
          this.grand_total.gt_cin +
          ',' +
          this.grand_total.gt_cout +
          ',' +
          this.grand_total.gt_withdrawals +
          ',' +
          this.grand_total.gt_adjustment +
          ',' +
          this.grand_total.gt_end_bal +
          '\n\n'
      } else if (this.tabSelected === '14' && this.currentTab === 3) {
        csvStr +=
          'Grand Total,' +
          ',' +
          this.grand_total.gt_deposits +
          ',' +
          this.grand_total.gt_cin +
          ',' +
          this.grand_total.gt_cout +
          ',' +
          this.grand_total.gt_withdrawals +
          ',' +
          this.grand_total.gt_adjustment +
          '\n\n'
      } else if (this.tabSelected === '14' && this.currentTab === 4) {
        csvStr +=
          'Grand Total,' +
          this.grand_total.gt_deposits +
          ',' +
          this.grand_total.gt_withdrawals +
          ',' +
          this.grand_total.gt_adjustment +
          '\n' +
          '*Note: an unwagered balance should not accumulate when "pass-through" feature is enabled.' +
          '\n\n'
      } else if (this.tabSelected === '15') {
        csvStr += 'Grand Total,' + this.grand_total.gt_cin + ',' + this.grand_total.gt_cout + '\n\n'
      } else if (this.tabSelected === '16' || this.tabSelected === '17') {
        csvStr +=
          'Grand Total,' +
          this.grand_total.total_wat_in_out_device +
          ',' +
          this.grand_total.total_wat_in_out_system +
          ',' +
          this.grand_total.total_variance +
          ',' +
          this.grand_total.total_variancePctg +
          '\n\n'
      } else if (this.tabSelected === '18') {
        csvStr +=
          'Grand Total,' +
          this.grand_total.grandTotal_Amount +
          '\n' +
          comma.repeat(this.padding - 1) +
          'Failed Transaction Count,' +
          this.grand_total.total +
          '\n\n'
      } else if (this.tabSelected === '20') {
        csvStr +=
          'Grand Total,' +
          ',' +
          ',' +
          ',' +
          this.grand_total.prevTotal_Amount +
          ',' +
          this.grand_total.adjustedTotal_Amount +
          ',' +
          this.grand_total.finalTotal_Amount +
          '\n\n'
      } else if (this.tabSelected === '22') {
        csvStr +=
          'Grand Total,' +
          this.grand_total.debit_Total +
          ',' +
          this.grand_total.credit_Total +
          ',' +
          this.grand_total.transaction_Total +
          '\n\n'
      } else if (this.tabSelected === '29') {
        csvStr += 'Total Successful,' + this.grand_total.successTotal + '\n'
        csvStr += comma.repeat(this.padding - 1)
        csvStr += 'Total Failed,' + this.grand_total.failedTotal
        '\n\n'
      } else if (this.tabSelected === '30') {
        csvStr +=
          'Grand Total,' + this.grand_total.grandTotal + ',' + this.grand_total.feeTotal + '\n\n'
      }
    } else if (this.has_gt && !this.grand_total) {
      csvStr += 'No Data,'
    }
    csvStr += '\n\n' + comma.repeat(this.footerpadding) + 'Page: 1/1' + '\n'
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)
    this.report_data =
      (this.has_gt && this.grand_total) || this.exesrow ? this.newJsonTable : this.JsonTable
    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = title + ' ' + this.version + ' ' + this.formattedDate + '.csv'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.report_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; margin: 0.2in 0.5in 0.5in 0.5in; } }`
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

      const newdataNumbers = []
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
    this.report_fields = this.report_fields.filter(x => x.title !== 'Detail - CSV')
    this.report_data = this.filtered_aging_data
    this.report_total = null
    const date = this.agingDate ? moment(this.agingDate).format('DD-MM-YYYY') : ''
    const comma = ','
    var csvStr = ''
    const cols = this.report_fields.length - 2
    csvStr +=
      moment(this.today).format('DD-MM-YYYY') +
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
      hiddenElement.download =
        this.report_title + ' ' + this.version + ' ' + this.formattedDate + '.csv'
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
  sortFieldSettle: any
  sortOrderSettle: any
  currentSort = {
    key: null,
    value: null,
  }
  onQueryParamsChange(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    if (currentSort) this.currentSort = currentSort
    const sortField = this.currentSort.key
    const sortOrder = this.currentSort.value
    this.sortField =
      sortField && sortField != 'propertyId' && sortField != 'propertyName' ? sortField : ''
    if (sortField != 'propertyId' && sortField != 'propertyName') {
      if (sortOrder == 'descend') {
        this.sortOrder = 'DESC'
      } else if (sortOrder == 'ascend') {
        this.sortOrder = 'ASC'
      } else {
        this.sortOrder = 'DESC'
      }
    }
    this.pageSize = pageSize

    this.pageIndex = pageIndex
    this.changeTab(this.tabSelected)
  }
  onQueryParamsChangeSettle(params: NzTableQueryParams) {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortFieldSettle = sortField ? sortField : ''
    this.sortOrderSettle = sortOrder == 'ascend' ? 'ASC' : 'DESC'
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    this.changeTab(this.tabSelected)
  }

  currentTab = 1
  clickTab(page, id) {
    this.currentTab = id
    let date_format = 'YYYY-MM-DD'

    if (page === '14') {
      if (this.currentTab === 1) {
        this.report_fields = this.Player_Activity
        this.tabType = 'DAILY_REPORT'
      } else if (this.currentTab === 2) {
        this.report_fields = this.reportSummary
        this.tabType = 'SUMMARY'
      } else if (this.currentTab === 3) {
        this.report_fields = this.playerActivityDetailed
        this.tabType = 'DETAILED'
      } else if (this.currentTab === 4) {
        this.report_fields = this.playerActivityConsolidated
        this.tabType = 'CONSOLIDATED'
      }
      this.setTab === this.tabType ? this.getPlayerActivityReport(this.tabType) : ''
    } else if (page === '15') {
      if (this.currentTab === 1) {
        this.report_fields = this.liabilityNew
        this.tabType = 'DETAILED'
      } else if (this.currentTab === 2) {
        this.report_fields = this.reportSummary
        this.tabType = 'SUMMARY'
      }
      this.setTab === this.tabType ? this.getReportLiabilityNew(this.tabType) : ''
    } else if (page === '23') {
      if (this.currentTab === 1) {
        this.report_fields = this.CashierSummary
        this.tabType = 'SUMMARY'
      } else if (this.currentTab === 2) {
        this.report_fields = this.CashierSummaryOverall
        this.tabType = 'OVERALL'
      }
      this.setTab === this.tabType ? this.getCashierSummaryReport(this.tabType) : ''
    }
  }

  isNumber(data) {
    return data == 'No data found.'
  }
  checkRange(params: any) {
    if (!params) {
      this.setDateData = false
      this.setTab = false
      return (this.dateRangeCheck = false)
    } else if (params.length == 0) {
      this.setDateData = false
      this.setTab = false
      return (this.dateRangeCheck = false)
    } else {
      return (this.dateRangeCheck = true)
    }
  }
  showError() {
    this.notification.error('Error: Missing Date', 'Please enter a date to display the data')
  }
  resetDatabyTable() {
    this.filtered_Audit_Trail_Report = []
    this.filtered_liabilityNew = []
    this.filtered_LimitActivityReport = []
    this.filtered_watInRecon = []
    this.filtered_latest_data = []
    this.filtered_UserAccessLogs = []
    this.filtered_newCSRNewData = []
    this.filtered_playerActivityReport = []
    this.filtered_watOutRecon = []
    this.filtered_failedTransactions = []
    this.filtered_CME = []
    this.filtered_patronInfo = []
    this.filtered_CashierTransaction = []
    this.filtered_SystemErrors = []
    this.filtered_ExceededDailyTransfer = []
    this.filtered_PSCR = []
    this.filtered_CashierAdjustmentReport = []
    this.filtered_SA = []
    this.filtered_TransactionActivityReport = []
    this.filtered_FeeReport = []
  }
  addDollar(params: any) {
    return `$${params}`
  }

  getReportsUrl(): string {
    const category = this.inferCategoryFromUrl()
    return `/${category}/reports`
  }

  private inferCategoryFromUrl(): string {
    const url = this.router.url
    const urlSegments = url.split('/')
    const segment = urlSegments.find(
      s => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }
}

import { CurrencyPipe, DecimalPipe } from '@angular/common'
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormGroup } from '@angular/forms'
import { DomSanitizer } from '@angular/platform-browser'
import { ActivatedRoute, Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment-timezone'
import { NzModalService } from 'ng-zorro-antd/modal'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { Voucher } from 'src/app/documents/voucher/voucher.component'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { LocalService } from 'src/app/services/local.service'
import { PrintService } from 'src/app/services/print.service'
import { Permission } from 'src/app/services/permission'
import { playerService } from 'src/app/services/player'
import { reportService } from 'src/app/services/report'
import { settingsService } from 'src/app/services/settings'
import * as PlayerActions from 'src/app/store/player/actions'
import * as Reducers from 'src/app/store/reducers'
import * as ReportActions from 'src/app/store/report/actions'
import { CustomHttpService } from 'src/app/services/custom-http.service'
interface PlayerActList {
  created: string
  modified: string
  kind: string
  credit: string
  debit: string
}
interface PatronNotifList {
  received_by: string
  date: string
  status: string
}
interface LimitActList {
  created: string
  modified: string
  totalLimit: string
  status: string
}

interface FeeActList {
  created: string
  modified: string
  highWaterMark: string
  hwmFee: string
}

interface PaymentActList {
  created: string
  modified: string
  status: string
  kind: string
  credit: string
}

@Component({
  standalone: false,
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.scss'],
})
export class CustomerComponent implements OnInit {
  @ViewChild('makePaymentInput', { static: false })
  makePaymentInput: ElementRef
  notifType: any = ''
  agreement_data: any
  newPlayerStatus: any = 'active'
  changeStatusNotes: any = ''
  changeStatus = false
  limitActivityProcess = false
  limitActivityAdd = false
  limitActivityEdit = false
  clicked = false
  hasPdf = false
  isEdit = false
  AggreEdit = false
  selfLimitOnly = false
  limitDateByDaily: string = 'daily'
  limitDateByWeekly: string = 'weekly'
  limitDateByMonthly: string = 'monthly'
  patron_paymentType: any
  patron_amount: string
  patron_approved: string
  patron_reason: string
  selfLimit: any
  hasAggre = false
  userLimits: boolean
  seDayLimitHolder: string = '30'
  seDayLimit: string = '30'
  listType: any = 'grid'
  timeStamp: string
  gameID: string
  patronStatus: string
  reason: string
  playerApproved: string
  internalTransactionId: string
  transactType: string
  fundSource: string
  fundDestination: string
  amount: string
  processBy: string
  newPatron = false
  oneTime = false
  filterBy: [] = []
  bannedPatronHolder: boolean = false
  bannedPatron: boolean = false
  sePatronHolder: boolean = false
  sePatron: boolean = false
  public paymentModal = false
  public cashoutModal = false
  public cashoutPinModal = false
  public adjustmentModal = false
  public internalAdjModal = false
  public printModal = false
  public signModal = false
  public agreement = false
  public newSigned = false
  public notesModal = false
  public deleteNotifModal = false
  public notifSearchActive = false
  public markerAdjModal = false
  public eventHistoryModal = false
  public PlayerActivityHistoryModal = false
  noteTitle: any = ''
  noteDesc: any = ''
  notesFilter: any = ''
  filterNotes: any = []
  has_card_tier: boolean = false
  notifdate: any = []
  filterMarkerline: any = []
  dateRange: any = [Date, Date]
  dateRangeCheck: any = false
  keyword: any = ''
  filter_PlayerActivity = []
  Notes: any = ''
  Status: any = ''
  Reason: any = ''
  RequestedAmount: any = ''
  ApprovedAmount: any = ''
  UserDayLimits = ['30', '90', '180', '365']
  Duration = ''
  adLineUpd: boolean = false
  adLineAdd: boolean = false
  isDelete = false
  prevLimit: any
  prevPatron: any
  playerModified = false
  patronModified = false
  isAdd = false
  prevData: any
  isModified = false
  base64Image: any = []
  kycDocumentTitle: any
  version: any
  errorMessage: string
  public InternalAdjustmentModal = false
  public InternalAdjustmentConfirmationModal = false

  limitDelete = {
    gameType: '',
  }
  newLimit = {
    gameType: '',
    gameTypeId: '',
    dailyMaxAmount: '0.00',
    weeklyMaxAmount: '0.00',
    monthlyMaxAmount: '0.00',
  }
  availableGames = []
  globalExclusionDay = '0'

  public adjustmentSuccessModal = false
  selectedTab: any
  createdby: any
  gaugeType = 'arch'
  gaugeValue = 10
  gaugeLabel = 'Available Line Limit'
  thresholdConfigUnderwriting = {}

  playerData = {
    firstName: '',
    lastName: '',
    Email: '',
    playerCardNumber: '',
    status: '',
    PhoneNumber: '',
    BirthDate: '',
    IdType: '',
    IdNumber: '',
    IdExpireDate: '',
    IdCountry: '',
    IdState: '',
    DriverLicenseType: '',
    DLIssueDate: '',
    DLIssuingCountry: '',
    DLIssuingState: '',
    DLExpireDate: '',
  }

  playerLimits = {}

  makePaymentForm: any = {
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
  }
  makeAdjustmentForm: any = {
    amount: '0.00',
    method: '',
    employee: '',
    playerCardNumber: '',
    description: '',
    whole: '',
    decimal: '',
  }

  filteredTable: any = []
  markerInfo = {
    totalBalanceCredit: 0,
    availableLimit: 0,
    surplus_amount: 0,
    status: '',
    availableLimitCurrency: 0,
    surplus_amountCurrency: 0,
    totalBalanceDebit: 0,
    totalLimit: 0,
  }

  creditFactor: any = {
    Age: 'None',
    MonthlyIncome: 0,
    VerifiedIncome: 'No',
    MonthsInClub: 'None',
    VantageScore: '',
    VantagePercent: '',
    VantageScoreLabel: '',
    Theo: 'None',
    Bank: 'No',
    Date: '',
    Status: '',
    Remarks: '',
    Accepted: 0,
    Offer: 0,
    CARD_TIER: '',
  }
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
  addAdLineForm: any = {
    ApprovedAmount: '',
    RequestedAmount: '',
    Reason: '',
    Notes: '',
    Status: '',
    IsByPass: '',
    NoOfApproval: 0,
  }
  patronList: any = {
    recieved_by: '',
    date: '',
    Status: '',
  }
  markerInfoFee: any
  markerLimitStatus: any
  selectedValue = 'offered'
  patronSelectedValue: any
  tabContentDeac = false
  tabsWithPermissions = []
  patron_PaymentType = [
    {
      value: 'Cash',
      label: 'Cash',
      isEnabled: '',
    },
    {
      value: 'Check',
      label: 'Check',
      isEnabled: '',
    },
    {
      value: 'Koin',
      label: 'Koin',
      isEnabled: '',
    },
    {
      value: 'Koin',
      label: 'Koin',
      isEnabled: '',
    },
    {
      value: 'Koin',
      label: 'Koin',
      isEnabled: '',
    },
  ]
  tabs = [
    {
      icon: 'icon-marker-info',
      name: 'Marker Info',
      code: 'marker_info',
      key: '1',
    },
    {
      icon: 'icon-player-info',
      name: 'Customer Profile',
      code: 'patron_info',
      key: '2',
    },
    {
      icon: 'icon-limit-activity',
      name: 'Line Activity',
      code: 'limit_activity_player',
      key: '4',
    },
    {
      icon: 'icon-players-fee',
      name: 'Customer Fees',
      code: 'patron_fees',
      key: '5',
    },
    {
      icon: 'icon-payments',
      name: 'Payments',
      code: 'payment',
      key: '6',
    },
    {
      icon: 'icon-statements',
      name: 'Statements',
      code: 'statement',
      key: '7',
    },
    {
      icon: 'icon-underwriting',
      name: 'Underwriting',
      code: 'underwriting',
      key: '8',
    },
    {
      icon: 'icon-statements',
      name: 'Notes',
      code: 'patron_notes',
      key: '9',
    },
    {
      icon: 'icon-bell',
      name: 'Notifications',
      code: 'patron_notif',
      key: '10',
    },
    {
      icon: 'icon-activity',
      name: 'Customer Activity',
      code: 'player_activity_history',
      key: '11',
    },
    {
      icon: 'icon-player-info',
      name: 'Internal Adjustment',
      code: 'internal_adjustment',
      key: '12',
    },
  ]
  PlayerActivityHistory = [
    {
      title: 'Time Stamp',
      dataIndex: 'transactionDateTime',
      class: 'text-center',
      sortFn: (a, b) => a.transactionDateTime.localeCompare(b.transactionDateTime),
    },
    {
      title: 'Transaction Type',
      dataIndex: 'fundingDestination',
      class: 'text-center',
      sortFn: (a, b) => a.fundingDestination.localeCompare(b.fundingDestination),
    },
    {
      title: 'Amount',
      dataIndex: 'adjustments',
      class: 'text-center',
      sortFn: (a, b) => a.adjustments.localeCompare(b.adjustments),
    },
    {
      title: 'Transaction Status',
      dataIndex: 'transactionStatus',
      class: 'text-center',
      sortFn: (a, b) => a.transactionStatus.localeCompare(b.transactionStatus),
    },
    {
      title: 'Proccessed by',
      dataIndex: 'processedBy',
      class: 'text-center',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
    {
      title: 'Action',
      dataIndex: 'TIME_STAMP',
      class: 'text-center',
      sortFn: (a, b) => a.TIME_STAMP.localeCompare(b.TIME_STAMP),
    },
  ]
  kycDocuments: any = [
    {
      modalId: '1',
      name: 'ID Capture Front',
      playerDocType: 'ID_FRONT',
      icon: '../assets/icons/icon-id-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '2',
      name: 'ID Capture Back',
      playerDocType: 'ID_BACK',
      icon: '../assets/icons/icon-id-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '3',
      name: 'Selfie Photo',
      playerDocType: 'SELFIE',
      icon: '../assets/icons/icon-smile-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '4',
      name: 'Player Signature',
      playerDocType: 'SIGNATURE',
      icon: '../assets/icons/icon-signature-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '5',
      name: 'Signed Terms and Agreement',
      playerDocType: 'TERMS',
      icon: '../assets/icons/icon-note-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '6',
      name: 'Dynamic Knowledge Based Authentication',
      playerDocType: 'OOW',
      icon: '../assets/icons/icon-oow.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
    {
      modalId: '7',
      name: 'Cashless Wagering Agreement',
      playerDocType: 'AGREEMENT',
      icon: '../assets/icons/icon-note-green.svg',
      sizeImage: '0',
      docStatus: 'Not Uploaded',
      status: 'pending',
      daysUploaded: '',
    },
  ]
  KYCDocument = []
  filteredStatementList = []
  dataList1 = []
  dataList2 = []
  statementList = []
  PlayerLimitsTitle = [
    {
      title: 'GameType',
      class: 'text-gray-7 text-uppercase text-bold',
    },
    {
      title: 'Daily',
      class: 'text-gray-7 text-uppercase text-bold',
    },
    // {
    //   title: 'Weekly',
    //   class: 'text-gray-7 text-uppercase text-bold',
    // },
    // {
    //   title: 'Monthly',
    //   class: 'text-gray-7 text-uppercase text-bold',
    // },
  ]
  Aggregation = [
    {
      gameType: '',
      dailyMaxAmount: '',
      weeklyMaxAmount: '',
      monthlyMaxAmount: '',
      limitDuration: '',
      limitEnabled: true,
    },
  ]
  aggregateEdit = {
    playerId: '',
    dailyMaxAmount: '',
    weeklyMaxAmount: '',
    monthlyMaxAmount: '',
    limitDuration: '',
    limitEnabled: true,
  }
  aggregateClean = {
    playerId: '',
    dailyMaxAmount: '',
    weeklyMaxAmount: '',
    monthlyMaxAmount: '',
    limitDuration: '',
    limitEnabled: true,
  }
  statements = [
    {
      title: 'Statement Date',
      dataIndex: 'PS_CREATE_DATE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.PS_CREATE_DATE.localeCompare(b.PS_CREATE_DATE),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Start Date',
      dataIndex: 'PS_START_DATE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.PS_START_DATE.localeCompare(b.PS_START_DATE),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'End Date',
      dataIndex: 'PS_END_DATE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.PS_END_DATE.localeCompare(b.PS_END_DATE),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Due Date',
      dataIndex: 'PS_DUE_DATE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.PS_DUE_DATE.localeCompare(b.PS_DUE_DATE),
      sortDirections: ['ascend', 'descend'],
    },
  ]
  PlayerActivityFilter = [
    {
      title: 'Time Stamp',
      dataIndex: 'transactionDateTime',
    },
    {
      title: 'Transaction Type',
      dataIndex: 'transactionType',
    },
    {
      title: 'Transaction Status',
      dataIndex: 'transactionStatus',
    },
    {
      title: 'Proceessed By',
      dataIndex: 'processedBy',
    },
  ]
  playerActivity = [
    // {
    //   title: 'Property Id',
    //   dataIndex: 'PropertyId',
    //   defaultSortOrder: '',
    //   sortFn: (a, b) => a.PropertyId.localeCompare(b.PropertyId),
    //   sortDirections: ['ascend', 'descend'],
    // },
    // {
    //   title: 'Property Name',
    //   dataIndex: 'PropertyName',
    //   defaultSortOrder: '',
    //   sortFn: (a, b) => a.PropertyName.localeCompare(b.PropertyName),
    //   sortDirections: ['ascend', 'descend'],
    // },
    {
      title: 'Date Transaction',
      dataIndex: 'TRANSACTION_CREATE_DATE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.TRANSACTION_CREATE_DATE.localeCompare(b.TRANSACTION_CREATE_DATE),
      sortDirections: ['ascend', 'descend'],
    },
    // {
    //   title: 'Date Modified',
    //   dataIndex: 'modified',
    //   defaultSortOrder: '',
    //   sortFn: (a, b) => a.modified.localeCompare(b.modified),
    //   sortDirections: ['ascend', 'descend'],
    // },
    {
      title: 'Type',
      dataIndex: 'TRANSACTION_TYPE_CODE',
      defaultSortOrder: '',
      sortFn: (a, b) => a.TRANSACTION_TYPE_CODE.localeCompare(b.TRANSACTION_TYPE_CODE),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Amount',
      dataIndex: 'TRANSACTION_AMOUNT',
      defaultSortOrder: '',
      className: 'credit',
      sortFn: (a, b) => a.TRANSACTION_AMOUNT - b.TRANSACTION_AMOUNT,
      sortDirections: ['ascend', 'descend'],
      class: 'text-right',
    },
    {
      title: 'Balance',
      dataIndex: 'TRANSACTION_CURRENT_BALANCE',
      defaultSortOrder: '',
      className: 'credit',
      sortFn: (a, b) => a.TRANSACTION_CURRENT_BALANCE - b.TRANSACTION_CURRENT_BALANCE,
      sortDirections: ['ascend', 'descend'],
      class: 'text-right',
    },
    // {
    //   title: 'Debit',
    //   dataIndex: 'debit',
    //   defaultSortOrder: '',
    //   className: 'debit',
    //   sortFn: (a, b) => a.debit - b.debit,
    //   sortDirections: ['ascend', 'descend'],
    //   class: 'text-right',
    // },
  ]

  limitActivity = [
    {
      title: 'Date Transaction',
      dataIndex: 'DateCreated',
      defaultSortOrder: '',
      sortFn: (a, b) => a.DateCreated.localeCompare(b.DateCreated),
    },
    {
      title: 'Approved Amount',
      dataIndex: 'ApprovedAmount',
      defaultSortOrder: '',
      sortFn: (a, b) => a.ApprovedAmount - b.ApprovedAmount,
      class: 'text-right',
    },
    {
      title: 'Requested Amount',
      dataIndex: 'RequestedAmount',
      defaultSortOrder: '',
      sortFn: (a, b) => a.RequestedAmount - b.RequestedAmount,
      class: 'text-right',
    },
    {
      title: 'Requested By',
      dataIndex: 'RequestedBy',
      defaultSortOrder: '',
      sortFn: (a, b) => a.RequestedBy.localeCompare(b.RequestedBy),
    },
    {
      title: 'Approved By',
      dataIndex: 'ApprovedBy',
      defaultSortOrder: '',
      sortFn: (a, b) => a.ApprovedBy.localeCompare(b.ApprovedBy),
    },
    {
      title: 'Status',
      dataIndex: 'Status',
      sortFn: (a, b) => a.Status.localeCompare(b.Status),
    },
    {
      title: 'Marker Number',
      dataIndex: 'MarkerNumber',
      sortFn: (a, b) => a.MarkerNumber.localeCompare(b.MarkerNumber),
    },
    {
      title: 'Approval',
      dataIndex: 'Status',
      sortFn: (a, b) => a.Status.localeCompare(b.Status),
    },
  ]

  payments = [
    {
      title: 'Date Transaction',
      dataIndex: 'created',
      defaultSortOrder: '',
      sortFn: (a, b) => a.created.localeCompare(b.created),
    },
    // {
    //   title: 'Date Modified',
    //   dataIndex: 'dateModified',
    //   defaultSortOrder: '',
    //   sortFn: (a, b) => a.dateModified.localeCompare(b.dateModified),
    // },
    {
      title: 'Status',
      dataIndex: 'status',
      sortFn: (a, b) => a.status.localeCompare(b.status),
    },
    {
      title: 'Kind',
      dataIndex: 'kind',
      defaultSortOrder: '',
      sortFn: (a, b) => a.kind.localeCompare(b.kind),
    },
    // {
    //   title: 'Credit',
    //   dataIndex: 'credit',
    //   defaultSortOrder: '',
    //   className: 'credit',
    //   sortFn: (a, b) => a.credit < b.credit,
    //   class: 'text-right',
    // },
    {
      title: 'Amount',
      dataIndex: 'debit',
      defaultSortOrder: '',
      className: 'debit',
      sortFn: (a, b) => a.debit - b.debit,
      class: 'text-right',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed_by',
      sortFn: (a, b) => a.processed_by.localeCompare(b.processed_by),
      sortDirections: ['ascend', 'descend'],
    },
  ]

  playerFees = [
    {
      title: 'Date Transaction',
      dataIndex: 'Date',
      defaultSortOrder: '',
      sortFn: (a, b) => a.Date.localeCompare(b.Date),
    },
    // {
    //   title: 'Date Modified',
    //   dataIndex: 'modified',
    //   defaultSortOrder: '',
    //   sortFn: (a, b) => a.modified.localeCompare(b.modified),
    // },
    {
      title: 'Fee Type',
      dataIndex: 'FeeType',
      defaultSortOrder: '',
      sortFn: (a, b) => a.FeeType.localeCompare(b.FeeType),
    },
    {
      title: 'Base Amount',
      dataIndex: 'BaseAmount',
      defaultSortOrder: '',
      sortFn: (a, b) => a.BaseAmount - b.BaseAmount,
      class: 'text-right',
    },
    {
      title: 'Fee Amount',
      dataIndex: 'FeeAmount',
      defaultSortOrder: '',
      sortFn: (a, b) => a.FeeAmount - b.FeeAmount,
      class: 'text-right',
    },
    {
      title: 'Processed By',
      dataIndex: 'processed_by',
      sortFn: (a, b) => a.processed_by.localeCompare(b.processed_by),
      sortDirections: ['ascend', 'descend'],
    },
  ]

  date = null
  status = 'offered'
  id: any
  playerStatusLower: any

  // here prince
  playerActList: PlayerActList[] = []
  limitActList: LimitActList[] = []
  PatronNotifList: PatronNotifList[] = []
  feeActList: FeeActList[] = []
  paymentActList: PaymentActList[] = []

  filteredplayerActList: PlayerActList[] = []
  filteredlimitActList: LimitActList[] = []
  filteredfeeActList: FeeActList[] = []
  filteredpaymentActList: PaymentActList[] = []

  playerActFilter: any
  statementFilter: any
  limitActFilter: any
  feeActFilter: any
  paymentActFilter: any

  dateTime = new Date().toLocaleString()
  ticket: any

  playerStatus: any
  playerIName: any
  playerName: any
  playerFName: any
  playerLName: any
  playerEmail: any
  playerCard: any
  playerEnrollmentStatus: any

  limits = []
  limitsType = []
  limitsEdit = {}
  limitsClean = {}
  limitsEditDisplay = {
    SLOT: {
      gameTypeId: '1',
      dailyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    },
    TABLE: {
      gameTypeId: '2',
      dailyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    },
    ONLINE: {
      gameTypeId: '3',
      dailyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    },
    IGAMING: {
      gameTypeId: '4',
      dailyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    },
  }

  thresholdConfig = {}
  printed: Boolean = false
  currentid: any
  visibleSection = ''
  metadata: any
  currentYear: number = new Date().getFullYear()
  userInfo: any = {}
  markerId: any
  mobileNumber: any
  playerAddress: any
  notes: any = []
  markerline: any = []
  notesDel: boolean = false
  statColors: any = []
  statusOptions: any = [
    { code: 'ACTIVE', desc: 'ACTIVE' },
    { code: 'PENDING', desc: 'PENDING' },
    { code: 'SUSPENDED', desc: 'SUSPENDED' },
    { code: 'CLOSED', desc: 'CLOSED' },
    { code: 'BANNED', desc: 'BANNED' },
  ]
  statusAdLine: any = [
    { code: 'APPROVE', desc: 'Approve' },
    { code: 'DECLINE', desc: 'Decline' },
  ]
  form: FormGroup
  isidCaptureVisible: boolean
  isFront = false
  isBack = false
  isSelfieVisible: boolean
  isSignatureVisible: boolean
  isAgreementVisible: boolean
  isAuthenticationVisible: boolean
  isCWAVisible: boolean

  vouchers: Voucher[] = []
  filteredVouchers: Voucher[] = []
  filterVoucherStatusBy = [
    {
      label: 'All',
      value: 'all',
    },
    {
      label: 'Available',
      value: 'available',
    },
    {
      label: 'Redeemed',
      value: 'redeemed',
    },
    {
      label: 'Cancelled',
      value: 'cancelled',
    },
    {
      label: 'Expired',
      value: 'expired',
    },
  ]
  filterVoucherStatus: string = ''
  voucherSearchText = ''
  isVoucherDetailVisible = false
  selectedVoucher: Voucher | null = null
  voucherModalBodyStyle = { padding: '24px' }
  voucherPageIndex = 1
  voucherPageSize = 6
  voucherTotal = 0
  isAnonymous = true
  customerBalance = 0

  constructor(
    private activatedRoute: ActivatedRoute,
    private store: Store<any>,
    public misc: MiscFunctions,
    public currencyPipe: CurrencyPipe,
    private http: CustomHttpService,
    public permission: Permission,
    private notification: NzNotificationService,
    private config: ConfigService,
    private playerService: playerService,
    private settings: settingsService,
    private localService: LocalService,
    private fb: FormBuilder,
    private modal: NzModalService,
    private report: reportService,
    public decimalPipe: DecimalPipe,
    private Sanitizer: DomSanitizer,
    private router: Router,
    private printService: PrintService,
  ) {
    this.form = fb.group({
      mobile: [''],
    })

    this.userInfo = JSON.parse(this.localService.getJsonValue('userInfo'))
    this.metadata = this.config.getMetadataConfig()
    this.thresholdConfigUnderwriting = this.metadata.players.thresholdConfigUnderwriting

    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
  }
  ngOnInit(): void {
    this.isAnonymous = this.inferCategoryFromUrl().includes('koin-direct')
    this.store.dispatch(new PlayerActions.Reset())
    this.activatedRoute.params.subscribe((params) => {
      this.id = params.id
      this.makePaymentForm.employee = params.id
      this.getPlayerDetails()
      this.getGlobalDayLimit()
      this.selectedTab = '2'
    })
    this.notesDel = this.permission.hasAccessToMenu('patron_notes', 'D')
    this.has_card_tier = this.metadata.client == 'gsr' || this.metadata.client == 'emerald'
    this.limitActivityProcess = this.permission.hasAccessToMenu('limit_activity', 'P')
    this.limitActivityAdd = this.permission.hasAccessToMenu('limit_activity', 'A')
    this.limitActivityEdit = this.permission.hasAccessToMenu('limit_activity', 'E')
    this.getReadAccess()
    this.getVersion()
  }
  getVersion() {
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
        ? ''
        : this.config.getVersion()
    }`
  }

  getReadAccess() {
    this.tabsWithPermissions = this.tabs
      .filter((x) => this.permission.hasAccessToMenu(x.code, 'R'))
      .map((tab) => {
        return tab
      })
  }
  getPrevData(data?: any) {
    this.prevData = data.data[0]
  }
  getPrevLimits(data?: any) {
    this.prevLimit = data
  }
  getPrevPatron(data?: any) {
    this.prevPatron = data.data[0]
  }
  getPlayerDetails(): void {
    this.thresholdConfig = {}
    this.store.dispatch(new PlayerActions.PlayerDetails(this.id))
    this.store.pipe(select(Reducers.getPlayerDetails)).subscribe((state) => {
      this.playerData = state.PlayerDetails
      this.currentid = this.id
      setTimeout(() => {
        if (this.playerData) {
          this.getPrevData(this.playerData)
          this.patronInfo()
        }
      }, 1000)
    })
    setTimeout(() => {
      // this.getFeeInfo()
      // this.getMarkerInfo()
    }, 1500)
  }
  getCheckPatronLimits(): void {
    this.playerService.getCheckPatronLimits(this.id).subscribe(
      async (data: any) => {
        this.userLimits = data.isSuccess
      },
      (err) => {
        this.userLimits = false
      },
    )
  }
  getPlayerLimits(): void {
    this.store.dispatch(new PlayerActions.PlayerLimits(this.id))
    this.store.pipe(select(Reducers.getPlayerLimits)).subscribe((state) => {
      this.playerLimits = state.PlayerLimits
      setTimeout(() => {
        if (this.playerLimits && this.playerLimits['data'][0]) {
          this.getPrevLimits(this.playerLimits['data'][0])
          this.Duration = this.playerLimits['data'][0].limitDuration
          this.userLimits = this.playerLimits['data'][0].limitEnabled
          this.patronLimits()
          // let playerAggre = this.playerLimits['data'].filter(x => x.gameType === 'AGGREGATE')
          // if (playerAggre[0].gameType == 'AGGREGATE') {

          // } else {
          //   return this.notification.error('Error', 'This Player has No Aggregate')
          // }
        }
      }, 25)
    })
  }
  firstName
  lastName
  email
  mobile
  address
  ssn

  patronInfo() {
    let data = this.playerData['data'].find((k) => {
      this.bannedPatron = k.status == 'BANNED'
      this.bannedPatronHolder = k.status == 'BANNED'
      return k.accountNumber == this.currentid
    })

    this.playerStatus = data.status
    this.playerStatusLower = this.playerStatus.toLowerCase()
    this.newPlayerStatus = this.playerStatus
    this.playerName = this.isAnonymous ? 'Anonymous' : data.firstName + ' ' + data.lastName
    this.playerIName = this.isAnonymous ? 'AN' : data.firstName[0] + data.lastName[0]
    this.playerFName = data.firstName
    this.playerLName = data.lastName
    this.playerEmail = data.email
    this.playerCard = data.accountNumber
    this.markerId = data.markerId
    this.mobileNumber = data.mobileNumber
    this.playerAddress = data.address1
    this.playerEnrollmentStatus = data.enrollmentStatus

    this.firstName = data.firstName
    this.lastName = data.lastName
    this.email = data.email
    this.mobile = data.mobileNumber
    this.address = data.address1
    this.ssn = data.ssn || ''
  }

  getAvailableLimits() {
    this.settings.getLimits().subscribe(
      async (globalData) => {
        this.availableGames = globalData.data.filter((limit) => {
          return !this.limitsType.includes(limit.gameType) && limit.gameTypeId != '3'
        })
      },
      (err) => {
        this.notification.error('Error', 'Cannot get global limits')
        this.availableGames = []
      },
    )
  }

  dayLimits = []
  getGlobalDayLimit() {
    this.dayLimits = ['0', '30', '90', '180', '365']
    this.settings.getExclusion().subscribe(
      async (globalData) => {
        let days = globalData.data.filter((gd) => {
          return gd.settingCode == 'SELF_EXCLUSION'
        })
        this.globalExclusionDay = days[0].settingValue
        this.dayLimits.splice(0, this.dayLimits.indexOf(this.globalExclusionDay))
      },
      (err) => {
        this.notification.error('Error', 'Cannot get global self-exclusion day limit')
        this.globalExclusionDay = '0'
      },
    )
  }

  SetDataValue(x) {
    this.Duration = x
    // this.patronLimits()
    this.limits.map((limit) => {
      this.limitsEdit[limit.gameType]['limitDuration'] = x
      this.limitsClean[limit.gameType]['limitDuration'] = x
    })
  }
  userLimitsBtn(x) {
    this.limits.map((limit) => {
      this.limitsEdit[limit.gameType]['limitEnabled'] = x
      this.limitsClean[limit.gameType]['limitEnabled'] = x
    })
  }
  globalLimits = []
  patronLimits() {
    let data = this.playerLimits['data']
    this.limits = data.filter((limit) => limit.gameTypeId != '3')
    this.limitsType = []
    this.limits.map((limit) => {
      limit.dailyMaxAmount = this.currencyPipe
        .transform(limit.dailyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
        .replace(',', '')
      limit.weeklyMaxAmount = this.currencyPipe
        .transform(limit.weeklyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
        .replace(',', '')
      limit.monthlyMaxAmount = this.currencyPipe
        .transform(limit.monthlyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
        .replace(',', '')
      this.limitsEdit[limit.gameType] = {
        playerId: this.id,
        gameType: limit.gameType,
        gameTypeId: limit.gameTypeId,
        dailyMaxAmount: limit.dailyMaxAmount.replace(/\$/g, ''),
        weeklyMaxAmount: '0',
        monthlyMaxAmount: '0',
        limitEnabled: !!this.userLimits,
      }
      this.limitsClean[limit.gameType] = {
        dailyMaxAmount: limit.dailyMaxAmount,
        weeklyMaxAmount: '0',
        monthlyMaxAmount: '0',
        limitEnabled: !!this.userLimits,
      }
      this.limitsType.push(limit.gameType)
      return limit
    })
    // this.limitsEdit['TABLE'] = this.limitsEdit['TABLE']
    //   ? {
    //       ...this.limitsEdit['TABLE'],
    //       dailyMaxAmount: this.currencyPipe
    //         .transform(this.limitsEdit['TABLE'].dailyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //       weeklyMaxAmount: this.currencyPipe
    //         .transform(this.limitsEdit['TABLE'].weeklyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //       monthlyMaxAmount: this.currencyPipe
    //         .transform(this.limitsEdit['TABLE'].monthlyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //     }
    //   : {}
    // this.limitsClean['TABLE'] = this.limitsClean['TABLE']
    //   ? {
    //       ...this.limitsClean['TABLE'],
    //       dailyMaxAmount: this.currencyPipe
    //         .transform(this.limitsClean['TABLE'].dailyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //       weeklyMaxAmount: this.currencyPipe
    //         .transform(this.limitsClean['TABLE'].weeklyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //       monthlyMaxAmount: this.currencyPipe
    //         .transform(this.limitsClean['TABLE'].monthlyMaxAmount, 'USD', '', '0.0-0')
    //         .replace(',', ''),
    //     }
    //   : {}

    // this.Aggregation = []
    // this.Aggregation = data.filter(limit => limit.gameTypeId == '3')
    // this.Aggregation.map(limit => {
    //   limit.dailyMaxAmount = this.currencyPipe
    //     .transform(limit.dailyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
    //     .replace(',', '')
    //   limit.weeklyMaxAmount = this.currencyPipe
    //     .transform(limit.weeklyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
    //     .replace(',', '')
    //   limit.monthlyMaxAmount = this.currencyPipe
    //     .transform(limit.monthlyMaxAmount.replace(/[$]/g, ''), 'USD', '', '1.2-2')
    //     .replace(',', '')

    //   this.aggregateEdit = {
    //     playerId: this.id,
    //     dailyMaxAmount: limit.dailyMaxAmount,
    //     weeklyMaxAmount: limit.weeklyMaxAmount,
    //     monthlyMaxAmount: limit.monthlyMaxAmount,
    //     limitDuration: this.Duration,
    //     limitEnabled: this.userLimits,
    //   }
    //   this.aggregateClean = {
    //     playerId: this.id,
    //     dailyMaxAmount: limit.dailyMaxAmount,
    //     weeklyMaxAmount: limit.weeklyMaxAmount,
    //     monthlyMaxAmount: limit.monthlyMaxAmount,
    //     limitDuration: this.Duration,
    //     limitEnabled: this.userLimits,
    //   }
    //   return limit
    // })
  }
  resetDetailsDefault() {
    this.firstName = this.playerFName
    this.lastName = this.playerLName
    this.email = this.playerEmail
    this.mobile = this.mobileNumber
    this.address = this.playerAddress

    this.isEdit = false
    this.isModified = false
  }

  limitsGameType = ['SLOT', 'TABLE', 'ONLINE', 'IGAMING']

  resetLimitsDefault() {
    for (let i = 0; i < this.limitsType.length; i++) {
      this.limitsEdit[this.limitsType[i]].dailyMaxAmount =
        this.limitsClean[this.limitsType[i]].dailyMaxAmount
      this.limitsEdit[this.limitsType[i]].weeklyMaxAmount =
        this.limitsClean[this.limitsType[i]].weeklyMaxAmount
      this.limitsEdit[this.limitsType[i]].monthlyMaxAmount =
        this.limitsClean[this.limitsType[i]].monthlyMaxAmount
    }
    this.aggregateEdit.dailyMaxAmount = this.aggregateClean.dailyMaxAmount
    this.aggregateEdit.weeklyMaxAmount = this.aggregateClean.weeklyMaxAmount
    this.aggregateEdit.monthlyMaxAmount = this.aggregateClean.monthlyMaxAmount
    this.globalLimits = []
    this.isEdit = false
    this.playerModified = false
    this.isAdd = false
    this.cancelList()
  }

  getFeeInfo(): void {
    this.thresholdConfig = {}
    this.store.dispatch(new PlayerActions.PlayerFeeInfo(this.playerCard))
    setTimeout(() => {
      this.store.pipe(select(Reducers.getPlayerFeeInfo)).subscribe((state) => {
        if (state.PatronFee) {
          let totalFees = 0
          state.PatronFee.filter((x) => !x.deleted).forEach((item) => {
            totalFees += +item.hwmFee
          })
          // setMarkerInfoFee(totalFees)
          this.markerInfoFee = totalFees
        }
      })
    }, 1000)
  }
  setMarkerLimitStatus(data): void {
    this.markerLimitStatus = data
  }
  saveAgreement() {
    this.store.dispatch(
      new PlayerActions.PlayerAgreement({
        date: moment(new Date()).format('YYYY-MM-DD'),
        playerCardNumber: this.playerCard,
      }),
    )
    this.signModal = false
    this.printModal = false
    this.newSigned = true
  }
  updateStat: any = ''
  changeStat(stat) {
    if (this.newPlayerStatus != stat) {
      this.newPlayerStatus = stat
    }
  }
  processChangeStatus() {
    return this.playerService
      .updateStatus({
        playercardnumber: this.playerCard.toString(),
        notes: this.changeStatusNotes,
        reason: '',
        status: this.updateStat,
      })
      .subscribe(
        async (data: any) => {
          this.getPlayerDetails()
          this.changeStatus = false
          this.notification.success('Success', `${data.message}`)
        },
        (error) => {
          this.changeStatus = false
          this.notification.error('Error', `${error.error.message}`)
        },
      )
  }
  getMarkerInfo(): void {
    this.thresholdConfig = {}
    this.clearMarkerInfo()
    this.store.dispatch(new PlayerActions.PlayerMarkerInfo(this.playerCard))
    setTimeout(() => {
      this.thresholdConfig = {}
      this.store.pipe(select(Reducers.getPlayerMarkerInfo)).subscribe((state) => {
        if (state) {
          const waitingForVerify = state.filter((x) => x.status === 'Pending Verification')
          if (waitingForVerify && waitingForVerify[0]) {
            this.setMarkerLimitStatus('Pending Verification')
          }
          const sorted = state // _.orderBy(state, 'modified', 'desc')
          // const active = sorted ? sorted.filter(x => x.status === 'Active') : []
          this.markerInfo = sorted[0] ? sorted[0] : this.markerInfo
          if (this.markerInfo.status == 'Declined' || this.markerInfo.status == 'Refused') {
            this.clearMarkerInfo()
          }
        }
      })
    }, 1000)
  }

  clearMarkerInfo() {
    this.markerInfo = {
      totalBalanceCredit: 0,
      availableLimit: 0,
      surplus_amount: 0,
      status: '',
      availableLimitCurrency: 0,
      surplus_amountCurrency: 0,
      totalBalanceDebit: 0,
      totalLimit: 0,
    }
  }

  handleAdjustment() {
    this.adjustmentModal = false
    this.adjustmentSuccessModal = true
  }

  handlePay() {
    this.paymentModal = false
  }

  onChange(result: Date[], table): void {
    let date_format = 'YYYY-MM-DD'
    const start = moment(result[0]).format(date_format)
    const end = moment(result[1]).format(date_format)
    let field = 'created'
    if (this.selectedTab == '3') field = 'TRANSACTION_CREATE_DATE'
    else if (this.selectedTab == '4') field = 'DateCreated'
    else if (this.selectedTab == '5') field = 'Date'
    else if (this.selectedTab == '7') field = 'PS_CREATE_DATE'

    this.filteredTable =
      result.length > 0
        ? table.filter((a) => {
            return (
              moment(a[field]).format(date_format) >= moment(start).format(date_format) &&
              moment(a[field]).format(date_format) <= moment(end).format(date_format)
            )
          })
        : table
    if (result.length == 0) {
      this.clickTab(this.selectedTab) // to reset to original data
    }
    this.replaceTable(this.filteredTable)
  }

  replaceTable(data) {
    if (this.selectedTab === '3') {
      this.filteredplayerActList = data
    } else if (this.selectedTab === '4') {
      this.filteredlimitActList = data
    } else if (this.selectedTab === '5') {
      this.filteredfeeActList = data
    } else if (this.selectedTab === '6') {
      this.filteredpaymentActList = data
    } else if (this.selectedTab === '7') {
      this.filteredStatementList = data
    }
  }

  blurAmount(api, element) {
    const temp = element.target.value.replace(/\,/g, '')
    element.target.value = temp.replace('$', '')

    if (!isNaN(element.target.value)) {
      let formattedAmount = this.currencyPipe.transform(element.target.value)
      element.target.value = formattedAmount
    }

    switch (api) {
      case 'cwaDeposit':
        if (!this.makePaymentForm.amount) return false
        if (this.makePaymentForm.amount.includes('.')) {
          let [whole, decimal] = this.makePaymentForm.amount.split('.')
          this.makePaymentForm.whole = whole
          this.makePaymentForm.decimal = decimal
        } else {
          this.makePaymentForm.whole = this.makePaymentForm.amount
        }
        break
      case 'cwaWithdraw':
        if (!this.makeAdjustmentForm.amount) return false
        if (this.makeAdjustmentForm.amount.includes('.')) {
          let [whole, decimal] = this.makeAdjustmentForm.amount.split('.')
          this.makeAdjustmentForm.whole = whole
          this.makeAdjustmentForm.decimal = decimal
        } else {
          this.makeAdjustmentForm.whole = this.makeAdjustmentForm.amount
        }
        break
    }
  }
  selectedStat: any = 'All'
  changePaymentTab(api) {
    if (api != this.selectedStat) {
      this.filteredTable = []
    }
    this.selectedStat = api
    this.getPaymentActList(api)
  }

  openMakePaymentModal() {
    this.paymentModal = true
    this.makePaymentForm = {}
    setTimeout(() => this.makePaymentInput.nativeElement.focus())
  }

  openCashOut() {
    this.cashoutModal = true
    this.makePaymentForm = {}
    this.visibleSection = ''
    setTimeout(() => this.makePaymentInput.nativeElement.focus())
  }

  openInternalModal() {
    // if (this.playerStatus == 'Inactive') {
    //   this.notification.warning('Error', 'Player is not active, adjustment is not allowed.')
    //   return false
    // }
    this.internalAdjModal = true
    this.makePaymentForm = {}
    setTimeout(() => this.makePaymentInput.nativeElement.focus())
  }
  async validateAmount(event, pass?) {
    if (event.target.value.charAt(0) == '0' && event.target.value.length >= 5) {
      event.target.value = event.target.value.slice(1)
    }

    if (event.target.value != '' && event.target.value != '.') {
      let value = event.target.value.replace('.', '')
      let length = value.length
      let decimal = value.slice(-2)
      let whole = value.substring(0, length - 2).replace(/,/gi, '')

      whole = whole.split(/(?=(?:\d{3})+$)/).join(',')
      this.makePaymentForm.whole = whole.replace(/,/gi, '')
      this.makePaymentForm.decimal = decimal
      this.makePaymentForm.amount = whole + '.' + decimal
    }
    if (event.target.value == '' || event.target.value == '.' || event.target.value == '0.0') {
      this.makePaymentForm.amount = '0.00'
    } else if (event.target.value.length == 3) {
      this.makePaymentForm.amount = '0' + this.makePaymentForm.amount
    }
    if (pass == '1') this.addAdLineForm.RequestedAmount = this.makePaymentForm.amount
    else if (pass == '2') this.addAdLineForm.ApprovedAmount = this.makePaymentForm.amount
  }
  processPay(api) {
    this.store.dispatch(new PlayerActions.Reset())
    this.ticket = ''
    this.makePaymentForm.markerId = this.markerId

    let printed = true
    switch (api) {
      case 'cwaDeposit':
        this.makePaymentForm.playerCardNumber = this.playerCard
        this.makePaymentForm.amount = this.makePaymentForm.amount.replace(/,/gi, '')
        this.store.dispatch(new PlayerActions.MakePayment(this.makePaymentForm))
        this.store.pipe(select(Reducers.makePaymentResult)).subscribe((state) => {
          if (state.paymentSuccess && this.makePaymentForm.amount) {
            this.ticket = state.paymentSuccess[0].casinoTransactionId

            setTimeout(() => {
              if (printed) {
                this.printService.print({ printSectionId: 'receipt', printTitle: 'Receipt' })
                this.makePaymentForm = {}
                printed = false
              }
            }, 1000)
          }
        })

        break
      case 'cwaWithdraw':
        this.makeAdjustmentForm.playerCardNumber = this.playerCard
        this.makePaymentForm.amount = this.makePaymentForm.amount.replace(/,/gi, '')
        this.store.dispatch(new PlayerActions.MakeAdjustment(this.makeAdjustmentForm))
        this.store.pipe(select(Reducers.makeAdjustmentResult)).subscribe((state) => {
          if (state.adjustmentSucess && this.makeAdjustmentForm.amount) {
            this.ticket = state.adjustmentSucess[0].casinoTransactionId
            setTimeout(() => {
              if (printed) {
                this.printService.print({ printSectionId: 'receipt', printTitle: 'Receipt' })
                this.makeAdjustmentForm = {}
                printed = false
              }
            }, 1000)
          }
        })
        break
      case 'adjustment':
        this.makePaymentForm.playerCardNumber = this.playerCard
        this.makePaymentForm.amount = this.makePaymentForm.amount.replace(/,/gi, '')
        this.store.dispatch(new PlayerActions.InternalAdjustment(this.makePaymentForm))
        this.store.pipe(select(Reducers.makeAdjustmentResult)).subscribe((state) => {
          if (state.internalAdjustmentSucess && this.makePaymentForm.amount) {
            this.ticket = state.internalAdjustmentSucess[0].casinoTransactionId
            setTimeout(() => {
              if (printed) {
                this.printService.print({ printSectionId: 'receipt', printTitle: 'Receipt' })
                this.makePaymentForm = {}
                printed = false
              }
            }, 1000)
          }
        })
        break
      case 'cashout':
        this.makePaymentForm.playerCardNumber = this.playerCard
        this.makePaymentForm.method = 'CASHOUT'
        this.makePaymentForm.amount = this.makePaymentForm.amount.replace(/,/gi, '')
        this.store.dispatch(new PlayerActions.CashOut(this.makePaymentForm))
        this.store.pipe(select(Reducers.cashOutResult)).subscribe((state) => {
          if (state.cashoutSuccess && this.makePaymentForm.amount) {
            this.ticket = state.cashoutSuccess[0].casinoTransactionId
            setTimeout(() => {
              if (printed) {
                this.printService.print({ printSectionId: 'receipt', printTitle: 'Receipt' })
                this.makePaymentForm = {}
                printed = false
              }
            }, 1000)
          }
        })
        break
    }
    setTimeout(() => {
      this.getMarkerInfo()
    }, 2000)

    this.paymentModal = false
    this.cashoutPinModal = false
    this.internalAdjModal = false
  }
  cashOutNext() {
    let amt = parseFloat(this.makePaymentForm.amount.replace(/,/gi, ''))
    if (this.markerInfo.surplus_amount < amt) {
      this.notification.warning(
        'Error',
        'Cash out amount must be less than or equal to the Surplus Amount!',
      )
      return false
    }
    this.cashoutModal = false
    this.cashoutPinModal = true
  }
  maskedPin(e) {
    this.visibleSection = this.visibleSection + e.target.value.replace(/\*/g, '')
    this.makePaymentForm.mpin = e.target.value.replace(/[0-9]/g, '*')
    this.makePaymentForm.pin = this.visibleSection
  }
  clickTab(key): void {
    this.selectedTab = key

    this.date = []
    switch (key) {
      case '1':
        // this.getFeeInfo()
        this.getMarkerInfo()
        break
      case '2':
        this.clickPersonalTab('1')
        break
      case '3':
        this.getPlayerActList({ pageIndex: 1, pageSize: 10 })
        break
      case '4':
        this.getLimitActList()
        break
      case '5':
        this.getFeeActList()
        break
      case '6':
        this.getPaymentActList(this.selectedStat)
        break
      case '7':
        this.getStatementList()
        break
      case '8':
        this.getCreditFactor()
        break
      case '9':
        this.filterNotes = []
        this.getPlayerNotes()
        break
      case '10':
        this.filterNotes = []
        this.notifdate = []
        this.notesFilter = ''
        this.notifSearchActive = false
        this.setOptions()
        this.getPlayerNotes(1)
        break
      case '11':
        this.dateRange = []
        this.getPlayerActivity()
        break
      case '12':
        this.getPaymentTypes()
        break
    }
  }
  editInternalAdjustment(): void {
    // this.editInternalAdjustmentForm = {}
    // if (internalData) {
    //   //Sample data value
    //   this.editInternalAdjustmentForm.Amount = internalData.amount
    //   this.editInternalAdjustmentForm.PaymentType = internalData.PaymentType
    //   this.editInternalAdjustmentForm.Reason = internalData.Reason
    // }
    this.InternalAdjustmentModal = true
  }
  editInternalAdjustmentForm = false
  patron_amountError = false
  patron_paymentTypeError = false
  patron_reasonError = false
  patron_approverError = false
  submitInternalAdjustment(): void {
    !this.patron_amount ? (this.patron_amountError = true) : (this.patron_amountError = false)
    !this.patron_paymentType
      ? (this.patron_paymentTypeError = true)
      : (this.patron_paymentTypeError = false)
    !this.patron_reason ? (this.patron_reasonError = true) : (this.patron_reasonError = false)
    !this.patron_approved ? (this.patron_approverError = true) : (this.patron_approverError = false)
    if (
      this.patron_amount &&
      this.patron_paymentType &&
      this.patron_reason &&
      this.patron_approved
    ) {
      this.oneTime = false
      this.InternalAdjustmentModal = false
      this.InternalAdjustmentConfirmationModal = true
    }
  }

  cancelInternalAdjustment() {
    this.patron_amount = ''
    this.patron_reason = ''
    this.patronSelectedValue = []
    this.patron_approved = ''
    this.InternalAdjustmentModal = false
    this.patron_amountError = false
    this.patron_paymentTypeError = false
    this.patron_reasonError = false
    this.patron_approverError = false
  }

  proceedInternalConfirmation(): void {
    this.InternalAdjustmentConfirmationModal = false
  }

  cancelInternalAdjustmentConfirmation(): void {
    this.patron_amount = ''
    this.patronSelectedValue = []
    this.patron_reason = ''
    this.patron_approved = ''
    this.InternalAdjustmentConfirmationModal = false
  }

  clickPersonalTab(key): void {
    this.isEdit = false

    switch (key) {
      case '1':
        this.getPlayerDetails()
        break
      case '2':
        this.getPlayerLimits()
        // this.getCheckPatronLimits()
        break
      case '3':
        this.getPatronSelfExclusion()
        break
      case '4':
        this.getS3ImageById()
        break
      case '5':
        this.getVouchers()
        break
    }
  }

  clickNote(index): void {}

  vantageScoreLabel(score) {
    if (score >= 781 && score <= 850) return 'Excellent'
    else if (score >= 661 && score <= 780) return 'Good'
    else if (score >= 601 && score <= 660) return 'Fair'
    else if (score >= 500 && score <= 600) return 'Poor'
    else if (score <= 499) return 'Very Poor'
  }

  getCreditFactor() {
    this.store.dispatch(new PlayerActions.CreditFactor(this.playerCard))
    this.store.pipe(select(Reducers.getCreditFactor)).subscribe((state) => {
      if (state && state[0]) {
        let percent = 0
        if (state[0].VANTAGE_SCORE) {
          percent = (state[0].VANTAGE_SCORE / 850) * 100
        }
        this.creditFactor = {
          Age: state[0].AGE ? state[0].AGE : 'None',
          MonthlyIncome: state[0].MONTHLY_INCOME ? state[0].MONTHLY_INCOME : 'None',
          VerifiedIncome: state[0].VERIFIED_INCOME == 'true' ? 'Yes' : 'No',
          MonthsInClub: state[0].MONTHS_IN_CLUB ? state[0].MONTHS_IN_CLUB : 'None',
          VantageScore: state[0].VANTAGE_SCORE,
          VantagePercent: percent,
          VantageScoreLabel: this.vantageScoreLabel(state[0].VANTAGE_SCORE),
          Theo:
            state[0].THEO && state[0].THEO != '{}'
              ? this.currencyPipe.transform(state[0].THEO, 'USD', '', '1.2-2')
              : 'None',
          Bank: state[0].BANK_LINKED == 'true' ? 'Yes' : 'No',
          Date: state[0].CREDIT_FACTOR_CREATE_DATE,
          Status: state[0].CREDIT_FACTOR_STATUS,
          Remarks: state[0].REMARKS,
          CARD_TIER: state[0].CARD_TIER,
          Offer: state[0].LINE_OFFER ? state[0].LINE_OFFER : 0,
          Accepted: state[0].LINE_ACCEPTED ? state[0].LINE_ACCEPTED : 0,
        }
      }
    })
  }
  paymentModal1: boolean = false
  paymentModalCheck: boolean = false
  checkPayment: any = {}
  togglePaymentModal(paymentModal, paymentModalCheck, data?) {
    this.checkPayment = {}
    this.paymentModal1 = paymentModal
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
              this.paymentModal1 = false
              this.changePaymentTab(this.selectedStat)
            },
            (err) => {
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
          .processCheck(this.checkPayment.player_card_number, {
            TransactionId: this.checkPayment.transaction_id,
            description: this.checkPayment.description,
            method: 'check',
            amount: parseFloat(this.checkPayment.amount),
          })
          .subscribe(
            async (data: any) => {
              this.notification.success('Success', data.message)
              this.paymentModal1 = false
              this.changePaymentTab(this.selectedStat)
            },
            (err) => {
              this.notification.error('Error', err.error.message ? err.error.message : err.error)
            },
          )
      },
      nzOnCancel: () => {},
    })
  }

  getPlayerActList(params) {
    let searchBy = {
      value: this.id,
      method: 'customerid',
      startdate: '',
      enddate: '',
      limit: 10,
    }

    if (Array.isArray(this.date) && this.date.length) {
      let date_format = 'YYYY-MM-DD'
      const start = moment(this.date[0]).format(date_format)
      const end = moment(this.date[1]).format(date_format)
      searchBy.startdate = start
      searchBy.enddate = end
      searchBy.limit = 999999999
    }

    this.store.dispatch(new PlayerActions.PlayerActList(searchBy, params))
    this.store.pipe(select(Reducers.getPlayerActList)).subscribe((state) => {
      if (state.playerActList) {
        this.pageTotal = this.date ? 1 : state.total
        this.playerActList = state.playerActList

        const options = {
          tokenize: true,
          fieldNormWeight: 0,
          threshold: 0.0,
          location: 0,
          distance: 300,
          maxPatternLength: 32,
          minMatchCharLength: 1,
          ignoreLocation: true,
          keys: [
            'TRANSACTION_CREATE_DATE',
            'TRANSACTION_TYPE_CODE',
            'TRANSACTION_AMOUNT',
            'TRANSACTION_CURRENT_BALANCE',
          ],
        }
        const lists = this.playerActList
        const fuse = new Fuse(lists, options)

        this.filteredplayerActList = this.playerActFilter
          ? fuse.search(this.playerActFilter).map((item) => {
              return item.item
            })
          : this.playerActList
      }
    })
  }

  getLimitActList() {
    this.store.dispatch(new PlayerActions.LimitActList(this.playerCard))
    this.store.pipe(select(Reducers.getLimitActList)).subscribe((state) => {
      if (state.limitActList) {
        this.limitActList = state.limitActList
        this.filteredlimitActList = this.limitActList
      }
    })
  }

  getFeeActList() {
    this.store.dispatch(new PlayerActions.FeeActList(this.playerCard))
    this.store.pipe(select(Reducers.getFeeActList)).subscribe((state) => {
      if (state.feeActList) {
        this.feeActList = state.feeActList
        this.filteredfeeActList = this.feeActList
      }
    })
  }

  getPaymentActList(api?) {
    this.store.dispatch(new PlayerActions.PaymentActList({ card: this.playerCard, api: api }))
    this.store.pipe(select(Reducers.getPaymentActList)).subscribe((state) => {
      if (state.paymentActList) {
        this.paymentActList = state.paymentActList
        this.filteredpaymentActList = this.paymentActList
      }
    })
  }
  getStatementList() {
    this.store.dispatch(new PlayerActions.StatementList(this.playerCard))
    this.store.pipe(select(Reducers.getStatement)).subscribe((state) => {
      if (state.statement) {
        this.statementList = state.statement.reverse()
        this.filteredStatementList = this.statementList
      }
    })
  }

  filterStatement() {
    if (this.statementFilter !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: ['PS_START_DATE', 'PS_END_DATE', 'PS_DUE_DATE', 'PS_CREATE_DATE'],
      }
      if (this.date.length > 0) {
        this.onChange(this.date, this.statementList)
      } else {
        this.filteredStatementList = this.statementList
      }
      const lists = this.filteredStatementList
      const fuse = new Fuse(lists, options)
      this.filteredStatementList = this.statementFilter
        ? fuse.search(this.statementFilter).map((item) => {
            return item.item
          })
        : lists
      this.filteredTable = this.filteredStatementList
    } else {
      if (this.date.length > 0) {
        this.onChange(this.date, this.statementList)
      } else {
        this.getStatementList()
      }
    }
  }

  filterPlayerAct() {
    if (!(this.date && this.date.length > 0)) this.date = null
    this.getPlayerActList({ pageIndex: 1, pageSize: 10 })
  }

  filterLimitAct() {
    if (this.limitActFilter !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: [
          'DateCreated',
          'ApprovedAmount',
          'RequestedAmount',
          'RequestedBy',
          'ApprovedBy',
          'MarkerNumber',
          'Status',
        ],
      }
      if (this.date.length > 0) {
        this.onChange(this.date, this.limitActList)
      } else {
        this.filteredlimitActList = this.limitActList
      }
      const lists = this.filteredlimitActList
      const fuse = new Fuse(lists, options)
      this.filteredlimitActList = this.limitActFilter
        ? fuse.search(this.limitActFilter).map((item) => {
            return item.item
          })
        : lists
      this.filteredTable = this.filteredlimitActList
    } else {
      if (this.date.length > 0) {
        this.onChange(this.date, this.limitActList)
      } else {
        this.getLimitActList()
      }
    }
  }

  filterFeeAct() {
    if (this.feeActFilter !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: [
          'Date',
          'FeeType',
          'BaseAmount',
          'FeeAmount',
          'BaseAmountCurrency',
          'FeeAmountCurrency',
          'processed_by',
        ],
      }
      if (this.date.length > 0) {
        this.onChange(this.date, this.feeActList)
      } else {
        this.filteredfeeActList = this.feeActList
      }
      const lists = this.filteredfeeActList
      const fuse = new Fuse(lists, options)
      this.filteredfeeActList = this.feeActFilter
        ? fuse.search(this.feeActFilter).map((item) => {
            return item.item
          })
        : lists
      this.filteredTable = this.filteredfeeActList
    } else {
      if (this.date.length > 0) {
        this.onChange(this.date, this.feeActList)
      } else {
        this.getFeeActList()
      }
    }
  }

  filterPaymentAct() {
    if (this.paymentActFilter !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: ['created', 'modified', 'status', 'kind', 'debit', 'debitCurrency', 'processed_by'], //'creditCurrency',
      }
      if (this.date.length > 0) {
        this.onChange(this.date, this.paymentActList)
      } else {
        this.filteredpaymentActList = this.paymentActList
      }
      const lists = this.filteredpaymentActList
      const fuse = new Fuse(lists, options)
      this.filteredpaymentActList = this.paymentActFilter
        ? fuse.search(this.paymentActFilter).map((item) => {
            return item.item
          })
        : lists
      this.filteredTable = this.filteredpaymentActList
    } else {
      if (this.date.length > 0) {
        this.onChange(this.date, this.paymentActList)
      } else {
        this.getPaymentActList()
      }
    }
  }
  JsonData = ''
  JsonFields = []
  setJson() {
    this.JsonData = ''
    this.playerActivity.map((e) => {
      this.JsonFields.push(e.title)
    })

    this.filteredplayerActList.map((element: any) => {
      this.JsonData +=
        // element.PropertyId +
        // ',' +
        // element.PropertyName +
        // ',' +
        element.TRANSACTION_CREATE_DATE +
        ',' +
        element.TRANSACTION_TYPE_CODE +
        ',' +
        element.TRANSACTION_AMOUNT.replace(/,/g, '') +
        ',' +
        element.TRANSACTION_CURRENT_BALANCE.replace(/,/g, '') +
        '\n'
    })
  }

  JsonToCSV(title) {
    this.setJson()

    var csvStr = this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') {
      csvStr = csvStr.substring(0, csvStr.length - 1)
    }

    var hiddenElement = document.createElement('a')
    hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
    hiddenElement.target = '_blank'
    hiddenElement.download = this.playerName + '_' + title + '.csv'
    hiddenElement.click()
  }

  getPercentage(a, limit, data) {
    this.thresholdConfig = {}
    let percentage = 0
    limit = Number(limit)
    data.surplus_amount = Number(data.surplus_amount)
    const has_surplus = data.surplus_amount > 0

    if (has_surplus) {
      limit += data.surplus_amount
    }
    percentage = (a / limit) * 100
    this.thresholdConfig[0] = this.metadata.players.thresholdConfigColor
    if (percentage > 0 && has_surplus) {
      this.thresholdConfig[percentage] = this.metadata.players.thresholdConfigPercentage
    }
    return has_surplus ? 100 : percentage
  }

  /* new print Agreement */
  printAgreement(event) {
    let printedAgreement = false
    event.preventDefault()
    this.store.dispatch(
      new PlayerActions.GenerateAgreement({
        playerCardNumber: this.playerCard,
      }),
    )
    this.store.pipe(select(Reducers.generateAgreement)).subscribe((state) => {
      setTimeout(() => {
        if (state.AgreementData != undefined && printedAgreement == false) {
          document.getElementById('agreement').innerHTML = state.AgreementData
          this.printService.print({ printSectionId: 'agreement', printTitle: 'Agreement' })
          document.getElementById('cancelPrint').click()
          // this.printModal = false
          this.newSigned = true
          printedAgreement = true
          this.getPlayerDetails()
        }
      }, 1000)
    })
  }

  viewAgreement() {
    let printed = false
    this.store.dispatch(new PlayerActions.PreviewAgreement(this.id))
    this.store.pipe(select(Reducers.previewAgreement)).subscribe((state) => {
      setTimeout(() => {
        if (state.PreviewAgreement != undefined && printed == false) {
          document.getElementById('agreement').innerHTML = state.PreviewAgreement
          this.printService.print({ printSectionId: 'agreement', printTitle: 'Agreement' })
          printed = true
        }
      }, 1000)
    })
  }

  /* end of print agreement */

  printStatement(event, id) {
    this.store.dispatch(new PlayerActions.Reset())
    let printedStatement = false
    event.preventDefault()
    this.store.dispatch(new PlayerActions.GenerateStatement(id))
    this.store.pipe(select(Reducers.generateStatement)).subscribe((state) => {
      if (state.StatementData && printedStatement == false) {
        const fileUrl = URL.createObjectURL(state.StatementData)
        window.open(fileUrl, '_blank')
        printedStatement = true
      }
    })
  }

  printPayment(event, data) {
    event.preventDefault()
    this.makePaymentForm = {}
    this.makePaymentForm.playerCardNumber = data.playerCard
    this.makePaymentForm.markerId = data.markerId
    this.makePaymentForm.amount = this.currencyPipe.transform(data.debit, 'USD', '', '1.2-2')
    this.ticket = data.casino_transaction_id
    this.dateTime = data.datetime
    this.createdby = data.full_name ? data.full_name : data.createdBy
    this.makePaymentForm.method = data.kind

    if (this.makePaymentForm.amount.includes('.')) {
      let [whole, decimal] = this.makePaymentForm.amount.split('.')
      whole = whole.replace(',', '')
      // whole = this.misc.commafy(whole)['__zone_symbol__value']
      this.makePaymentForm.whole = whole
      this.makePaymentForm.decimal = decimal
    } else {
      this.makePaymentForm.whole = data.amount
    }
    setTimeout(() => {
      this.printService.print({ printSectionId: 'receipt', printTitle: 'Receipt' })
      this.makePaymentForm = {}
    }, 1000)
  }

  showConfirmNoteDelete(note): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: 'Do you want to delete this note?',
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.deletePlayerNotes(note.Id)
      },
    })
  }
  showConfirmNotificationDelete(note): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: 'Do you want to delete this notification?',
      nzOkText: 'Confirm',
      nzOnOk: () => {
        // this.deletePlayerNotes(note.Id)
      },
    })
  }
  search: Boolean = false
  pageSize = 10
  pageTotal = 0
  pageIndex = 1
  options: any
  // setOptions() {
  //   let date = this.notifdate
  //   let date_format = 'YYYY-MM-DD'
  //   const start = date[0] ? moment(date[0]).format(date_format) : ''
  //   const end = date[1] ? moment(date[1]).format(date_format) : ''

  //   if (this.search == true) this.pageIndex = 1
  //   this.search = false
  //   let filters = ['Subject', 'Content', 'NotificationType', 'Receiver', 'SentDate']
  //   let filterby = filters.join('|')
  //   this.options = {
  //     PatronId: this.id,
  //     filter: filterby,
  //     value: this.notesFilter,
  //     startdate: start,
  //     enddate: end, //,
  //     NotificationType: this.notifType,
  //   }
  // }
  setOptions() {
    let start = '',
      end = ''
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'

    start = this.misc.defaultReportStartDate
    end = this.misc.defaultReportEndDate

    if (date[0] && date[1]) {
      start = moment(date[0]).format(date_format)
      end = moment(date[1]).format(date_format)
    }
    let filters =
      this.filterBy.length > 0
        ? this.filterBy
        : ['processedBy', 'transactionType', 'transactionDateTime', 'transactionStatus']
    let filterby = filters.join('|')
    this.options = {
      PatronId: this.id,
      filter: filterby,
      value: this.keyword,
      startdate: start,
      enddate: end,
    }
  }
  getPlayerNotes(type?) {
    if (type == 1) this.setOptions()
    let params =
      type == 1
        ? {
            limit: this.pageSize,
            page: this.pageIndex,
            options: this.options,
          }
        : {
            filter: 'customerid',
            limit: this.pageSize,
            page: this.pageIndex,
            value: this.id,
            startdate: '',
            enddate: '',
          }

    return this.playerService.getPlayerNotes(params, type).subscribe(
      async (data: any) => {
        this.notes = data.data
        this.pageTotal = parseInt(data.total)
        this.filterNotes = this.notes
      },
      (err) => {
        this.notes = []
      },
    )
  }
  notifPagination(e) {
    this.pageIndex = e
    this.getPlayerNotes(1)
  }
  getAdvanceLine() {
    return this.playerService.getAdvanceLine(this.id).subscribe(async (data: any) => {
      this.markerline = data.Data
      this.filterMarkerline = this.markerline
    })
  }
  addAdvanceLine(adLineData?): void {
    this.addAdLineForm = {}
    if (adLineData) {
      this.addAdLineForm.RequestId = adLineData.RequestId
      this.addAdLineForm.ApprovedAmount = this.misc.transformCurrency(
        adLineData.ApprovedAmount,
        true,
      )
      this.addAdLineForm.RequestedAmount = this.misc.transformCurrency(
        adLineData.RequestedAmount,
        true,
      )
      this.addAdLineForm.Reason = adLineData.Reason
      this.addAdLineForm.Notes = adLineData.Notes
      this.addAdLineForm.Status = adLineData.Status
      this.addAdLineForm.Title = adLineData.Title
      this.addAdLineForm.IsByPass = adLineData.IsByPass
      this.addAdLineForm.NoOfApproval = adLineData.NoOfApproval
    }
    this.markerAdjModal = true
  }
  updateMarkerLine() {
    this.addAdLineForm.RequestId ? this.updateAdLineStatus() : this.addMarkerLine()
  }
  addMarkerLine() {
    return this.playerService
      .addMarkerLine({
        PlayerCardNumber: this.playerCard,
        RequestedAmount: this.addAdLineForm.RequestedAmount
          ? this.addAdLineForm.RequestedAmount.replace(/\,/g, '')
          : '',
        Reason: this.addAdLineForm.Reason ? this.addAdLineForm.Reason : '',
        Notes: this.addAdLineForm.Notes ? this.addAdLineForm.Notes : '',
      })
      .subscribe(
        async (data: any) => {
          this.notification.success('Success', `${data.message}`)
          this.getLimitActList()
        },
        (error) => {
          this.addAdLineForm = {}
          let err = error.error
          this.notification.error('Error', `${err.message}`)
        },
      )
  }
  addAdLineCancel(): void {
    this.addAdLineForm = {}
    this.markerAdjModal = false
  }
  updateAdLineStatus() {
    parseFloat(this.makePaymentForm.amount.replace(/,/gi, ''))
    let requested = parseFloat(this.addAdLineForm.RequestedAmount.replace(/,/gi, ''))
    let approved = parseFloat(this.addAdLineForm.ApprovedAmount.replace(/,/gi, ''))
    if (requested < approved) {
      this.notification.error(
        'Error',
        `Approve Amount must be equal or less than Requested Amount.`,
      )
      return false
    }
    return this.playerService
      .updateAdLineStatus({
        PlayerRequestId: this.addAdLineForm.RequestId,
        Reason: this.addAdLineForm.Reason ? this.addAdLineForm.Reason : '',
        Notes: this.addAdLineForm.Notes ? this.addAdLineForm.Notes : '',
        Status: this.addAdLineForm.Status ? this.addAdLineForm.Status : '',
        ApprovedAmount: this.addAdLineForm.ApprovedAmount.replace(/\,/g, ''),
        IsBypass: this.addAdLineForm.IsByPass == true ? 'Y' : 'N',
      })
      .subscribe(
        async (data: any) => {
          this.patronInfo()
          this.notification.success('Success', `${data.message}`)
          this.getLimitActList()
        },
        (error) => {
          this.addAdLineForm = {}
          let err = error.error
          this.notification.error('Error', `${err.message}`)
        },
      )
  }
  statusValid() {
    this.addAdLineForm.ApprovedAmount = ''
  }

  addPlayerNotes() {
    return this.playerService
      .addPlayerNotes({
        CustomerId: this.id,
        Title: this.noteTitle,
        Content: this.noteDesc,
      })
      .subscribe(
        async (data: any) => {
          this.notification.success('Success', `${data.message}`)
          this.getPlayerNotes()
        },
        (err) => {
          this.notification.error('Error', `${err.message}`)
        },
      )
  }
  editPlayerNotes() {
    return this.playerService.editPlayerNotes(this.id).subscribe(
      async (data: any) => {
        this.notification.success('Success', `${data.message}`)
        this.getPlayerNotes()
      },
      (err) => {
        this.notification.error('Error', `${err.message}`)
      },
    )
  }
  deletePlayerNotes(id) {
    return this.playerService.deletePlayerNotes(id).subscribe(
      async (data: any) => {
        this.notification.success('Success', `${data.Message}`)
        this.getPlayerNotes()
      },
      (err) => {
        this.notification.error('Error', `${err.Message}`)
      },
    )
  }
  filterPlayerNotes(type?) {
    if (this.notesFilter !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys:
          type !== 1
            ? ['Title', 'Note', 'Author', 'CreateDate']
            : ['Content', 'NotificationType', 'Receiver', 'SentDate'],
      }
      this.filterNotes = []
      this.filterNotes = this.notes
      const lists = this.filterNotes
      const fuse = new Fuse(lists, options)
      this.filterNotes = this.notesFilter
        ? fuse.search(this.notesFilter).map((item) => {
            return item.item
          })
        : lists

      this.filteredTable = this.filterNotes
    } else {
      this.getPlayerNotes(type)
    }
  }
  filterNotifType() {
    if (this.notifType) {
      this.filterNotes = this.notes.filter((z) => z.NotificationType === this.notifType)
    }
  }
  patronHistory(LOG_ID) {
    this.getPatronNotifHistory(LOG_ID)
    this.eventHistoryModal = true
  }
  getPatronNotifHistory(LOG_ID) {
    this.store.dispatch(new PlayerActions.PatronNotifList(LOG_ID))
    this.store.pipe(select(Reducers.getPatronNotifHistory)).subscribe((state) => {
      if (state.PatronNotifList) {
        this.PatronNotifList = state.PatronNotifList
      }
    })
  }

  updatePlayerDetails() {
    let data = {
      playerId: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      address1: this.address,
      email: this.email,
      mobileNo: this.form.controls['mobile'].value,
      status: this.newPlayerStatus,
    }
    return this.playerService.updatePlayerDetails(data).subscribe(
      async (e) => {
        this.getPlayerDetails()
        this.isEdit = false
        this.isModified = false
        this.notification.success('Success', `${e.message}`)
      },
      (error) => {
        this.notification.error('Error', `${error.error.message}`)
      },
    )
  }

  deletePlayer() {
    let data = {
      firsName: this.firstName,
      lastName: this.lastName,
    }
    return this.playerService.deleteBannedPlayer(data).subscribe(
      async (data) => {
        this.notification.success('Success', `${data.data.message}`)
      },
      (error) => {
        console.log(error.error.message)
      },
    )
  }

  tempInputValue: string = ''

  limitGameTypeCounter = 0
  limitGameType = 'TABLE'
  updatePlayerLimits() {
    if (this.limitGameTypeCounter < this.limitsType.length) {
      let aggregate = this.globalLimits.filter((limit) => {
        return (
          limit.gameTypeId == this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].gameTypeId
        )
      })
      if (
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) ===
          0 ||
        this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount === ''
        // parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ===
        //   0 ||
        // parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount) ===
        //   0
      ) {
        this.playerModified = false
        this.notification.error(
          this.limitsType[this.limitGameTypeCounter],
          `Please enter a valid amount for ${this.limitsType[this.limitGameTypeCounter]} limit.`,
        )
        this.limitGameTypeCounter++
        this.updatePlayerLimits()
      } else if (
        !this.limitsClean[this.limitsType[this.limitGameTypeCounter]].limitEnabled !=
        this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].limitEnabled
      ) {
        return this.playerService
          .updatePlayerLimits(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]])
          .subscribe(
            async (data) => {
              this.playerModified = false
              this.notification.success(this.limitsType[this.limitGameTypeCounter], data.message)
              this.limitGameTypeCounter++
              this.updatePlayerLimits()
            },
            (error) => {
              this.playerModified = false
              this.isEdit = false
              return this.notification.error('Error', error.error.message)
            },
          )
      } else if (
        parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) ==
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount)
        // parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ==
        //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) &&
        // parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount) ==
        //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
      ) {
        this.playerModified = false
        this.limitGameTypeCounter++
        this.updatePlayerLimits()
      } else if (
        parseFloat(aggregate[0].dailyMaxAmount) <
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount)
        // parseFloat(aggregate[0].weeklyMaxAmount) <
        //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ||
        // parseFloat(aggregate[0].monthlyMaxAmount) <
        //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
      ) {
        this.playerModified = false
        this.notification.error(
          this.limitsType[this.limitGameTypeCounter],
          'Individual limit must be equal or lower than the global limit.',
        )
      }
      // else if (
      //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) >
      //     parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ||
      //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) >
      //     parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
      // ) {
      //   this.playerModified = false
      //   return this.notification.error(
      //     'Error',
      //     'Monthly must be equal or more than weekly. Weekly must be equal or more than daily.',
      //   )
      // }
      else {
        return this.playerService
          .updatePlayerLimits(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]])
          .subscribe(
            async (data) => {
              this.playerModified = false
              this.notification.success(this.limitsType[this.limitGameTypeCounter], data.message)
              this.limitGameTypeCounter++
              this.updatePlayerLimits()
            },
            (error) => {
              this.playerModified = false
              this.isEdit = false
              return this.notification.error('Error', error.error.message)
            },
          )
      }
    } else {
      this.hasAggre = false
      this.resetLimitsDefault()
      this.getPlayerLimits()
      this.isEdit = false
      this.limitGameTypeCounter = 0
    }
  }

  getGlobalLimits() {
    return this.settings.getLimits().subscribe(
      async (limits) => {
        this.globalLimits = limits.data
      },
      (error) => {
        this.notification.error('Error', error.error.message)
      },
    )
  }

  updateAggregate() {
    this.aggregateEdit = {
      ...this.Aggregation[0],
      ...this.aggregateEdit,
      limitEnabled: this.userLimits,
    }
    if (this.globalLimits) {
      let aggregate = this.globalLimits.filter((limit) => {
        return limit.gameTypeId == '3'
      })
      if (
        (this.Duration === '0' && parseFloat(this.aggregateEdit.dailyMaxAmount) === 0) ||
        (this.Duration === '0' && parseFloat(this.aggregateEdit.weeklyMaxAmount) === 0) ||
        (this.Duration === '0' && parseFloat(this.aggregateEdit.monthlyMaxAmount) === 0) ||
        (this.Duration === '' && parseFloat(this.aggregateEdit.dailyMaxAmount) === 0) ||
        (this.Duration === '0' && parseFloat(this.aggregateEdit.weeklyMaxAmount) === 0) ||
        (this.Duration === '0' && parseFloat(this.aggregateEdit.monthlyMaxAmount) === 0)
      ) {
        this.isEdit = false
        this.playerModified = false
        this.notification.error('Self Limit Settings', 'Please specify limit duration.')
        this.notification.error('Aggregate', 'Please enter a valid amount for aggregate limit.')
        return this.updatePlayerLimits()
      } else if (
        parseFloat(this.aggregateEdit.dailyMaxAmount) === 0 ||
        parseFloat(this.aggregateEdit.weeklyMaxAmount) === 0 ||
        parseFloat(this.aggregateEdit.monthlyMaxAmount) === 0
      ) {
        this.isEdit = false
        this.notification.error('Aggregate', 'Please enter a valid amount for aggregate limit.')
        return this.updatePlayerLimits()
      } else if (this.Duration === '0' || this.Duration === '') {
        this.isEdit = false
        this.playerModified = false
        return this.notification.error('Self Limit Settings', 'Please specify limit duration.')
      } else if (
        parseFloat(aggregate[0].dailyMaxAmount) < parseFloat(this.aggregateEdit.dailyMaxAmount) ||
        parseFloat(aggregate[0].weeklyMaxAmount) < parseFloat(this.aggregateEdit.weeklyMaxAmount) ||
        parseFloat(aggregate[0].monthlyMaxAmount) < parseFloat(this.aggregateEdit.monthlyMaxAmount)
      ) {
        this.isEdit = false
        this.playerModified = false
        return this.notification.error(
          'Aggregate',
          'Individual limit must be equal or lower than the global limit.',
        )
      } else if (this.Aggregation[0].limitDuration != this.Duration && this.selfLimitOnly) {
        return this.playerService.updatePlayerLimits(this.aggregateEdit).subscribe(
          async (data) => {
            this.notification.success('Success', 'Self-Limit Settings Updated')
            this.hasAggre ? this.notification.success('Aggregate', data.message) : ''
            return this.updatePlayerLimits()
          },
          (error) => {
            this.isEdit = false
            this.playerModified = false
            this.notification.error('Error', error.error.message)
            return this.updatePlayerLimits()
          },
        )
      } else if (
        parseFloat(this.aggregateEdit.dailyMaxAmount) ==
          parseFloat(this.aggregateClean.dailyMaxAmount) &&
        parseFloat(this.aggregateEdit.weeklyMaxAmount) ==
          parseFloat(this.aggregateClean.weeklyMaxAmount) &&
        parseFloat(this.aggregateEdit.monthlyMaxAmount) ==
          parseFloat(this.aggregateClean.monthlyMaxAmount)
      ) {
        return this.updatePlayerLimits()
      } else if (this.limits.length < 0) {
        if (
          parseFloat(this.aggregateEdit.dailyMaxAmount) <
            parseFloat(
              this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount,
            ) ||
          parseFloat(this.aggregateEdit.weeklyMaxAmount) <
            parseFloat(
              this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount,
            ) ||
          parseFloat(this.aggregateEdit.monthlyMaxAmount) <
            parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
        ) {
          this.isEdit = false
          return this.notification.error(
            'Error',
            'Property Limits cannot be greater than Aggregate Limits.',
          )
        } else {
          this.playerService.updatePlayerLimits(this.aggregateEdit).subscribe(
            async (data) => {
              this.notification.success('Aggregate', data.message)
              return this.updatePlayerLimits()
            },
            (error) => {
              this.isEdit = false
              return this.notification.error('Aggregate', error.error.message)
            },
          )
        }
      } else {
        this.playerService.updatePlayerLimits(this.aggregateEdit).subscribe(
          async (data) => {
            this.playerModified = false
            this.notification.success('Aggregate', data.message)
            return this.updatePlayerLimits()
          },
          (error) => {
            this.isEdit = false
            this.playerModified = false
            this.notification.error('Aggregate', error.error.message)
            return this.updatePlayerLimits()
          },
        )
      }
    }
  }

  newLimitsList = []

  addToList() {
    let hasGameType = this.availableGames.filter((ag) => ag.gameType == this.newLimit.gameType)
    this.newLimit.gameTypeId = hasGameType.length > 0 ? hasGameType[0].gameTypeId : null
    if (
      this.newLimit.gameType &&
      !this.existingGameType(this.limits, this.newLimit) &&
      parseFloat(this.newLimit.dailyMaxAmount) != 0 &&
      parseFloat(this.newLimit.weeklyMaxAmount) != 0 &&
      parseFloat(this.newLimit.monthlyMaxAmount) != 0
    ) {
      if (
        parseFloat(this.newLimit.dailyMaxAmount) > parseFloat(this.aggregateEdit.dailyMaxAmount) ||
        parseFloat(this.newLimit.weeklyMaxAmount) >
          parseFloat(this.aggregateEdit.weeklyMaxAmount) ||
        parseFloat(this.newLimit.monthlyMaxAmount) > parseFloat(this.aggregateEdit.monthlyMaxAmount)
      ) {
        this.notification.error('Error', 'Cannot accept limits that is greater than aggregate.')
      } else if (
        parseFloat(this.newLimit.dailyMaxAmount) > parseFloat(this.newLimit.weeklyMaxAmount) ||
        parseFloat(this.newLimit.weeklyMaxAmount) > parseFloat(this.newLimit.monthlyMaxAmount)
      ) {
        return this.notification.error(
          'Error',
          'Monthly must be equal or more than weekly. Weekly must be equal or more than daily.',
        )
      } else {
        // Pushes the newly added limits to the limit list
        this.newLimitsList.push(this.newLimit)
        this.limits.push(this.newLimit)
        this.limitsEdit[this.newLimit.gameType] = this.newLimit

        // After adding to the list -> reset and hide fields
        this.newLimit = {
          gameType: '',
          gameTypeId: '',
          dailyMaxAmount: '0.00',
          weeklyMaxAmount: '0.00',
          monthlyMaxAmount: '0.00',
        }
        this.isAdd = false
      }
    } else if (!this.newLimit.gameType) {
      this.notification.error(
        'Error',
        'Blank Game Type. The game type field must be filled in to proceed. Please select a game type from the dropdown before attempting to save or update the information.',
      )
    } else if (this.existingGameType(this.limits, this.newLimit)) {
      this.notification.error(
        'Error',
        'Duplicate Game Type. The game type you entered already exists in the system. Please choose a different and unique game type.',
      )
    } else if (
      parseFloat(this.newLimit.dailyMaxAmount) == 0 ||
      parseFloat(this.newLimit.weeklyMaxAmount) == 0 ||
      parseFloat(this.newLimit.monthlyMaxAmount) == 0
    ) {
      this.notification.error(
        'Error',
        'Zero Limit. Limits must be greater than zero but less than or equal to the property limits. Please enter a valid limit that is greater than zero and adheres to the overall restrictions.',
      )
    }
  }

  cancelList() {
    for (let i = 0; i < this.limits.length; i++) {
      for (let j = 0; j < this.newLimitsList.length; j++) {
        if (this.limits[i].gameType == this.newLimitsList[j].gameType) {
          this.newLimitsList.splice(j)
          return this.limits.splice(i)
        }
      }
    }
  }

  checkInList(limit) {
    let inList = this.newLimitsList.filter((l) => {
      return l.gameType == limit.gameType
    })
    if (inList.length > 0) {
      this.newLimitsList = []
      this.deleteOneInList(limit)
      this.newLimitsList = []
    } else {
      this.isDelete = true
      this.limitDelete = limit
    }
  }

  deleteOneInList(toRemove) {
    let newLimits = []
    for (let i = 0; i < this.limits.length; i++) {
      if (this.limits[i].gameType != toRemove.gameType) {
        newLimits.push(this.limits[i])
      }
    }
    this.limits = newLimits
  }

  existingGameType(array, compare) {
    for (let i = 0; i < array.length; i++) {
      if (array[i].gameType.toLowerCase() == compare.gameType.toLowerCase()) {
        return true
      }
    }
    return false
  }

  newLimitCounter = 0
  addNewLimit() {
    // let hasGameType = this.availableGames.filter(ag => ag.gameType == this.newLimit.gameType)
    // this.newLimit.gameTypeId = hasGameType.length > 0 ? hasGameType[0].gameTypeId : null
    // if (this.newLimit.gameTypeId) {
    //   return this.playerService.addNewLimit(this.id, this.newLimit).subscribe(
    //     async data => {
    //       this.notification.success('Success', data.message)
    //       this.getPlayerLimits()
    //       this.isAdd = false
    //     },
    //     error => {
    //       this.notification.error('Error', error.error.message)
    //     },
    //   )
    // }
    if (this.newLimitCounter < this.newLimitsList.length) {
      this.playerService.addNewLimit(this.id, this.newLimitsList[this.newLimitCounter]).subscribe(
        async (data) => {
          this.notification.success('Success', data.message)
          this.newLimitCounter++
          this.addNewLimit()
        },
        (error) => {
          this.notification.error('Error', error.error.message)
          this.newLimitCounter++
          this.addNewLimit()
        },
      )
    } else {
      this.cancelList()
      this.updateAggregate()
      this.newLimitsList = []
      this.newLimitCounter = 0
    }
  }

  cancelNewLimit() {
    this.newLimit = {
      gameType: '',
      gameTypeId: '',
      dailyMaxAmount: '0.00',
      weeklyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    }
  }

  deleteLimit() {
    return this.playerService.deleteLimit(this.id, this.limitDelete).subscribe(async (data) => {
      this.notification.success('Success', 'Successfully deleted Individual Property Limits.')
      this.newLimit = {
        gameType: '',
        gameTypeId: '',
        dailyMaxAmount: '0.00',
        weeklyMaxAmount: '0.00',
        monthlyMaxAmount: '0.00',
      }
      this.isDelete = false
      this.getPlayerLimits()
    })
  }

  resetSwitches() {
    this.patronModified = false
    this.bannedPatron = this.bannedPatronHolder
    this.sePatron = this.sePatronHolder
    this.seDayLimit = this.seDayLimitHolder
  }

  updatePatronStatus() {
    let data = {
      playerId: this.id,
      status: this.bannedPatron ? 'BANNED' : this.sePatron ? 'SUSPENDED' : 'ACTIVE',
    }
    return this.playerService.updatePatronStatus(data).subscribe(
      async (e) => {
        this.getPlayerDetails()
        this.getPatronSelfExclusion()
        this.isEdit = false
        this.patronModified = false
        this.notification.success('Success', `${e.message}`)
      },
      (error) => {
        this.patronModified = false
        this.bannedPatron = this.bannedPatronHolder
        this.notification.error('Error', `${error.error.message}`)
      },
    )
  }

  globalExclusion
  exclusionSwitch(on) {
    if (on) {
      this.settings.getExclusion().subscribe(async (e) => {
        let exclusion = e.data.filter((ex) => {
          return ex.settingCode == 'SELF_EXCLUSION'
        })
        this.globalExclusion = exclusion[0].settingValue
      })
    }
  }

  selfExcludeDays(days) {
    this.seDayLimit = days
    this.checkExclusionIfLower()
    if (days == '0') {
      this.sePatron = false
    } else {
      this.sePatron = true
      this.exclusionSwitch(true)
    }
  }

  updatePatronCondition() {
    if (
      (this.playerStatus === 'ACTIVE' && this.bannedPatron && this.sePatron) ||
      (this.playerStatus === 'ACTIVE' && this.bannedPatron && !this.sePatron) ||
      (this.playerStatus === 'BANNED' && !this.bannedPatron && !this.sePatron)
    ) {
      this.isEdit = false
      this.patronModified = false
      this.updatePatronStatus()
    } else {
      this.isEdit = false
      this.patronModified = false
      this.updatePatronExclusion()
    }
  }
  updatePatronExclusion() {
    let data = {
      playerId: this.id,
      days: this.seDayLimit,
      selfExclusionStatus: this.sePatron.toString(),
    }
    return this.playerService.updatePatronExclusion(data).subscribe(
      async (e) => {
        this.notification.success('Success', `${e.message}`)
        this.getPlayerDetails()
        this.getPatronSelfExclusion()
        this.isEdit = false
        this.patronModified = false
        // this.bannedPatron ? this.updatePatronStatus() : ''
        // !this.bannedPatron ? this.getPatronSelfExclusion() : ''
      },
      (error) => {
        this.sePatron = this.sePatronHolder
        this.seDayLimit = this.seDayLimitHolder
        if (error.error.message != 'The self exclusion inputs has not been changed.') {
          this.notification.error('Error', `${error.error.message}`)
        } else {
          this.notification.success('Success', 'Successfully Updated Patron Self-Exclusion.')
        }
        this.updatePatronStatus()
      },
    )
  }

  getPatronSelfExclusion() {
    let data = {
      playerId: this.id,
    }
    return this.playerService.getPatronSelfExclusion(data).subscribe(
      async (e) => {
        this.newPatron = false
        this.getPrevPatron(e)
        this.sePatron = e.data[0].patronExclusion
        this.sePatronHolder = e.data[0].patronExclusion
        this.seDayLimit = e.data[0].numberOfDays
        this.seDayLimitHolder = e.data[0].numberOfDays
      },
      (error) => {
        this.newPatron = true
        if (error.error.message == 'No data found.') {
          this.sePatron = false
        } else {
          this.notification.error('Error', `${error.error.message}`)
        }
      },
    )
  }

  checkExclusionIfLower() {
    this.errorMessage =
      parseInt(this.seDayLimit) < parseInt(this.globalExclusionDay)
        ? 'The individual self-exclusion day limit should be equal or greater than the property self-exclusion setting.'
        : ''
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
    const currentSort = sort.find((item) => item.value !== null)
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
    this.getPlayerActivity()
    // this.changeTab(this.tabSelected)
  }

  onPageIndexChange(pageIndex: number) {
    this.pageIndex = pageIndex
    this.getPlayerActivity()
  }
  onPageSizeChange(pageSize: number) {
    this.pageSize = pageSize
    this.pageIndex = 1
    this.getPlayerActivity()
  }

  onQueryParamsChangePlayerAct(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find((item) => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    // this.getPlayerActList(params)
  }

  resetValues() {
    this.newLimit.gameType = ''
    this.newLimit.dailyMaxAmount = '0.00'
    this.newLimit.weeklyMaxAmount = '0.00'
    this.newLimit.monthlyMaxAmount = '0.00'
  }

  FRONTID: any
  BACKID: any
  FRONTBACK: any
  allNewData: any = []
  sizeImage: any
  S3Image: any
  SIGNATURE: any
  S3ImageBack: any
  ImageTitle: any
  mimeType: any
  SELFIE: any
  TERMS: any
  No_image: boolean = false
  No_image_Back: boolean = false
  oow: any
  AGREEMENT: any
  newKYCDocuments = []
  getS3ImageById() {
    return this.playerService.getS3Image(this.id).subscribe(
      async (data) => {
        this.base64Image = data.data
        // let kyc = this.kycChecker(this.base64Image.playerDocType)
        this.base64Image.map((x, y) => {
          let check = this.kycChecker(x.playerDocType)
          let awsS3 = x.imageURL.split('/')
          ;((x.status = check.docStatus),
            (x.modalId = check.modalId),
            (x.icon = check.icon),
            (x.name = check.name),
            (x.sizeImage =
              awsS3[0] === 'https:'
                ? this.convertKb(parseInt(x.contentLength))
                : this.computeFileSize(x.imageURL)))
        })
        this.FRONTID = this.base64Image.filter((x) => x.playerDocType === 'ID_FRONT')
        this.BACKID = this.base64Image.filter((x) => x.playerDocType === 'ID_BACK')
        this.SELFIE = this.base64Image.filter((x) => x.playerDocType === 'SELFIE')
        this.SIGNATURE = this.base64Image.filter((x) => x.playerDocType === 'SIGNATURE')
        this.TERMS = this.base64Image.filter((x) => x.playerDocType === 'TERMS')
        this.oow = this.base64Image.filter((x) => x.playerDocType === 'OOW')
        this.AGREEMENT = this.base64Image.filter((x) => x.playerDocType === 'AGREEMENT')
        // this.FRONTBACK = this.FRONTID.concat(this.BACKID)
        // this.getImageInfo()
      },
      (err) => {
        if (err.error.message == 'No data returned!') {
          this.No_image = false
        } else {
          this.notification.error('Error', err.error.message)
        }
      },
    )
  }
  infoData: any = []

  // getImageInfo() {
  //   this.infoData = [
  //     this.FRONTID.length === 0 ? {} : this.FRONTID[0],
  //     this.BACKID.length === 0 ? {} : this.BACKID[0],
  //     this.SELFIE.length === 0 ? {} : this.SELFIE[0],
  //     this.SIGNATURE.length === 0 ? {} : this.SIGNATURE[0],
  //     this.TERMS.length === 0 ? {} : this.TERMS[0],
  //   ]
  //   this.kycDocuments.map((x, y) => {
  //     if (this.infoData[y].playerDocType == x.playerDocType) {
  //       let awsS3 = this.infoData[y].imageURL.split('/')
  //       ;(x.sizeImage =
  //         awsS3[0] === 'https:'
  //           ? this.convertKb(parseInt(this.infoData[y].contentLength))
  //           : this.computeFileSize(this.infoData[y].imageURL)),
  //         (x.status = 'active'),
  //         (x.docStatus = this.infoData[y].docStatus.toLowerCase()),
  //         (x.daysUploaded = this.infoData[y].uploadDate)
  //     }
  //     return x
  //   })
  // }

  showModal(modalId: string) {
    switch (modalId) {
      case '1':
        this.IDCaptureFront()
        break
      case '2':
        this.IDCaptureBack()
        break
      case '3':
        this.SelfiePhoto()
        break
      case '4':
        this.Signature()
        break
      case '5':
        this.Terms()
        break
      case '6':
        this.OOW()
        break
      case '7':
        this.CWA()
        break
    }
  }
  // IDCapture() {
  //   this.ImageTitle = 'ID Capture'
  //   let awsS3 = []
  //   awsS3 = this.FRONTID[0].imageURL.split('/')
  //   if (awsS3[0] === 'https:') {
  //     this.S3Image = this.FRONTID[0].imageURL
  //     this.S3ImageBack = this.BACKID[0].imageURL
  //     this.isidCaptureVisible = true
  //   } else {
  //     this.S3ImageBack = this.convertToBase64(this.BACKID[0].imageURL, this.BACKID[0].mimeType)
  //     this.S3Image = this.convertToBase64(this.FRONTID[0].imageURL, this.FRONTID[0].mimeType)
  //     this.isidCaptureVisible = true
  //   }
  // }
  IDCaptureFront() {
    this.isFront = true
    this.ImageTitle = 'ID Capture'
    let awsS3 = []
    awsS3 = this.FRONTID[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      this.S3Image = this.FRONTID[0].imageURL
      this.isidCaptureVisible = true
    } else {
      this.S3Image = this.convertToBase64(this.FRONTID[0].imageURL, this.FRONTID[0].mimeType)
      this.isidCaptureVisible = true
    }
  }
  IDCaptureBack() {
    this.isBack = true
    this.ImageTitle = 'ID Capture'
    let awsS3 = []
    awsS3 = this.BACKID[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      this.S3Image = this.BACKID[0].imageURL
      this.isidCaptureVisible = true
    } else {
      this.S3Image = this.convertToBase64(this.BACKID[0].imageURL, this.BACKID[0].mimeType)
      this.isidCaptureVisible = true
    }
  }
  OOW() {
    this.ImageTitle = 'OOW'
    let awsS3 = []
    awsS3 = this.oow[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      this.S3Image = this.oow[0].imageURL
      this.isAuthenticationVisible = true
    } else {
      this.S3Image = this.convertToBase64(this.oow[0].imageURL, this.oow[0].mimeType)
      this.isAuthenticationVisible = true
    }
  }
  SelfiePhoto() {
    let awsS3 = []
    awsS3 = this.SELFIE[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      this.S3Image = this.SELFIE[0].imageURL
      this.isSelfieVisible = true
    } else {
      this.S3Image = this.convertToBase64(this.SELFIE[0].imageURL, this.SELFIE[0].mimeType)
      this.isSelfieVisible = true
    }
    this.ImageTitle = 'Selfie'
  }
  Signature() {
    let awsS3 = []
    awsS3 = this.SIGNATURE[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      this.S3Image = this.SIGNATURE[0].imageURL
      this.isSignatureVisible = true
    } else {
      this.S3Image = this.convertToBase64(this.SIGNATURE[0].imageURL, this.SIGNATURE[0].mimeType)
      this.isSignatureVisible = true
    }
    this.ImageTitle = 'Signature'
  }
  sanitizeURL: any
  Terms() {
    let awsS3 = []
    awsS3 = this.TERMS[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      var viewLink = document.createElement('a')
      viewLink.href = this.TERMS[0].imageURL
      viewLink.target = '_blank'
      viewLink.click()
      // this.isAgreementVisible = true
    } else {
      var base64 = this.TERMS[0].imageURL

      const blob = this.base64toBlob(base64, 'application/pdf')
      const url = URL.createObjectURL(blob)
      const pdfwindow = window.open('')
      pdfwindow.document.write("<iframe width = '100%' height= '100%' src='" + url + "' </iframe>")
      // this.isAgreementVisible = true
    }
  }
  CWA() {
    let awsS3 = []
    awsS3 = this.AGREEMENT[0].imageURL.split('/')
    if (awsS3[0] === 'https:') {
      var viewLink = document.createElement('a')
      viewLink.href = this.AGREEMENT[0].imageURL
      viewLink.target = '_blank'
      viewLink.click()
      // this.isAgreementVisible = true
    } else {
      var base64 = this.AGREEMENT[0].imageURL

      const blob = this.base64toBlob(base64, 'application/pdf')
      const url = URL.createObjectURL(blob)
      const pdfwindow = window.open('')
      pdfwindow.document.write("<iframe width = '100%' height= '100%' src='" + url + "' </iframe>")
      // this.isAgreementVisible = true
    }
  }
  closeModal() {
    this.S3Image = ''
    this.S3ImageBack = ''
    this.isFront = false
    this.isBack = false
    // this.S3Image = ''
    this.ImageTitle = ''
    this.isidCaptureVisible = false
    this.isSelfieVisible = false
    this.isSignatureVisible = false
    this.isAgreementVisible = false
    this.isAuthenticationVisible = false
    this.isCWAVisible = false
    this.isVoucherDetailVisible = false
    this.selectedVoucher = null
  }

  showVoucherDetail(voucher: Voucher) {
    this.selectedVoucher = voucher
    this.isVoucherDetailVisible = true
  }

  filterVouchers() {
    let filtered = [...this.vouchers]

    // Filter by search text (voucher number or amount) - client-side only
    if (this.voucherSearchText) {
      const searchLower = this.voucherSearchText.toLowerCase()
      filtered = filtered.filter((voucher) =>
        voucher.voucherNumber?.toLowerCase().includes(searchLower),
      )
    }

    this.filteredVouchers = filtered
  }

  onVoucherPageIndexChange(pageIndex: number) {
    this.voucherPageIndex = pageIndex
    this.getVouchers()
  }

  onVoucherPageSizeChange(pageSize: number) {
    this.voucherPageSize = pageSize
    this.voucherPageIndex = 1
    this.getVouchers()
  }

  formattedDate: any
  downloadImages(title: any) {
    this.ImageTitle = title
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10) // Format: YYYY-MM-DD
    setTimeout(() => {
      const style = document.createElement('style')
      style.innerHTML = `@media print { @page { size: portrait; margin: 0.2in 0.5in 0.5in 0.5in; } }`
      document.head.appendChild(style)
      this.printService.print({
        printSectionId: 'reportpdf',
        printTitle: this.ImageTitle + ' ' + this.version + ' ' + this.formattedDate,
        useExistingCss: true,
      })
    }, 500)
  }
  convertToBase64(data: any, mimeType: any) {
    const file = `data:${mimeType};base64,${data}`
    return file
  }
  convertKb(bytes: any) {
    let KB = bytes / 1024
    return KB.toFixed(2)
  }
  computeFileSize(base64: any) {
    const binaryString = base64

    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }
    const sizeInBytes = bytes.length
    const sizeInKB = sizeInBytes / 1024
    return sizeInKB.toFixed(2)
  }
  base64toBlob(base64, type = 'application/octet-stream') {
    const binstr = atob(base64)
    const len = binstr.length

    const arr = new Uint8Array(len)
    for (let i = 0; i < len; i++) {
      arr[i] = binstr.charCodeAt(i)
    }
    return new Blob([arr], { type: type })
  }
  kycChecker(doctypeCode: any) {
    for (let x = 0; x <= this.kycDocuments.length; x++) {
      if (this.kycDocuments[x].playerDocType == doctypeCode) {
        return this.kycDocuments[x]
      } else {
        console.log('end')
      }
    }
  }
  newPatron_Payment: any[]
  getPaymentTypes() {
    this.patron_amount = ''
    this.patron_paymentType = ''
    this.patron_reason = ''
    this.patron_approved = ''
    return this.settings.getPaymentType().subscribe(
      async (data: any) => {
        this.newPatron_Payment = this.patron_PaymentType.map((x, i) => {
          x.value = this.misc.capitalizeFirstLetter(
            data.data[i].paymentType.split('_')[0].toLowerCase(),
          )
          x.label = this.misc.capitalizeFirstLetter(
            data.data[i].paymentType.split('_')[0].toLowerCase(),
          )
          x.isEnabled = data.data[i].isEnabled
          return x
        })
        this.newPatron_Payment = this.newPatron_Payment.filter((y) => {
          return y.isEnabled === 'true' ? y : ''
        })
        this.InternalAdjustmentModal = true
      },
      (err) => {
        console.log(err)
      },
    )
  }
  getPatronPaymentType(e?) {
    this.patron_paymentType = e
  }
  updatePatronInteralAdjustment() {
    this.oneTime = true
    this.InternalAdjustmentConfirmationModal = false
    let params = {
      playerId: this.currentid,
      paymentType: this.patron_paymentType === 'Koinpay' ? 'Koin' : this.patron_paymentType,
      amount: parseFloat(this.patron_amount.replace(/\$/g, '')),
      approver: this.patron_approved,
      reason: this.patron_reason,
    }
    return this.playerService.patronInternalAdjustment(params).subscribe(
      async (res: any) => {
        this.getPDFReceipt(res.data.referenceId)
        this.patronSelectedValue = []
        return this.notification.success('Success', res.message)
      },
      (error) => {
        this.patronSelectedValue = []
        this.InternalAdjustmentConfirmationModal = false
        return this.notification.error('Error', error.error.message)
      },
    )
  }
  /**
   * Formats the input value dynamically as the user types
   */

  handlePatronAmount(event: Event, eventType: 'input' | 'blur' | 'focus'): void {
    const inputElement = event.target as HTMLInputElement

    if (eventType === 'focus') {
      // Remove formatting for easier editing
      if (this.patron_amount && this.patron_amount !== '$0.00') {
        this.tempInputValue = this.patron_amount.replace(/[$]/g, '') // Remove dollar sign
        inputElement.value = this.tempInputValue // Show raw value in the input
      } else {
        this.tempInputValue = ''
        inputElement.value = '' // Clear field on focus if empty
      }
      return
    }

    if (eventType === 'input') {
      // Allow decimals while typing, restrict to numeric characters and a single decimal point
      let input = inputElement.value.replace(/[^0-9.]/g, '') // Allow numbers and a single decimal point

      // Prevent multiple decimal points
      const parts = input.split('.')
      if (parts.length > 2) {
        input = `${parts[0]}.${parts.slice(1).join('')}` // Keep only one decimal point
      }

      // Update the input field as the user types without formatting
      this.tempInputValue = input // Store the unformatted value temporarily
      inputElement.value = input // Reflect the raw value in the input field
      return
    }

    if (eventType === 'blur') {
      // Format the value on blur
      let value = this.tempInputValue.replace(/[^0-9.]/g, '') // Remove any non-numeric characters

      if (!value || isNaN(parseFloat(value))) {
        this.patron_amount = '$0.00' // Default to $0.00 if input is invalid or empty
      } else {
        const [wholePart, decimalPart = ''] = value.split('.')
        const formattedDecimal = decimalPart.substring(0, 2).padEnd(2, '0') // Restrict to two digits and pad if needed
        this.patron_amount = `$${wholePart || '0'}.${formattedDecimal}`
      }

      // Update the input field with the formatted value
      inputElement.value = this.patron_amount
    }
  }

  handleDailyMaxAmount(event: Event, eventType: string, gameType: string): void {
    const inputElement = event.target as HTMLInputElement

    switch (eventType) {
      case 'focus':
        // Remove formatting on focus to allow plain number editing
        inputElement.value =
          this.limits
            .find((limit) => limit.gameType === gameType)
            ?.dailyMaxAmount.replace(/[^0-9.]/g, '') || ''
        break

      case 'input':
        // Update the temp value on input
        this.tempInputValue = inputElement.value.replace(/[^0-9.]/g, '')
        break

      case 'blur':
        // Apply formatting on blur
        const value = this.tempInputValue.replace(/[^0-9.]/g, '') // Clean non-numeric characters
        let formattedValue = '$0.00'

        if (value && !isNaN(parseFloat(value))) {
          const [wholePart, decimalPart = ''] = value.split('.')
          const formattedDecimal = decimalPart.substring(0, 2).padEnd(2, '0') // Restrict to two decimals
          formattedValue = `$${parseInt(wholePart || '0', 10).toLocaleString()}.${formattedDecimal}`
        }

        // Update the value in `limits` array
        const limit = this.limits.find((limit) => limit.gameType === gameType)
        if (limit) {
          limit.dailyMaxAmount = formattedValue // Assign formatted value to the specific limit
        }

        // Update the input element's display value
        inputElement.value = formattedValue
        break
    }
  }

  resetDatabyTable() {
    console.log('')
  }
  checkRange() {
    console.log('')
  }
  showError() {
    console.log('')
  }
  getPlayerActivity() {
    // let data = {
    //   playerId: this.currentid,
    // }
    // return this.report.getPlayerActivityHistory(data).subscribe(
    //   async data => {
    //     let dataHolder = data.data
    //     this.filter_PlayerActivity = dataHolder.slice(0, dataHolder.length - 1)
    //   },
    //   error => {
    //     console.log(error)
    //   },
    // )
    this.setOptions()
    this.store.dispatch(
      new ReportActions.PlayerActivityHistory({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.getPlayerActivityHistory)).subscribe((state) => {
      let dataHolder = state.playerActivityHistory.data
      setTimeout(() => {
        // this.filteredPlayerList = state.PlayerList.data
        this.filter_PlayerActivity = dataHolder.slice(0, dataHolder.length - 1)
        this.pageTotal = state.playerActivityHistory.total
      }, 25)
      // setTimeout(() => {
      //   this.filterPlayer()
      // }, 25)
    })
  }

  getVouchers() {
    // Prepare date range
    let startdate = '1970-1-1'
    const today = new Date()
    let enddate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate(),
    ).padStart(2, '0')}`

    if (this.date && this.date.length === 2 && this.date[0] && this.date[1]) {
      const start = this.date[0]
      const end = this.date[1]

      startdate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(
        start.getDate(),
      ).padStart(2, '0')}`
      enddate = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(
        end.getDate(),
      ).padStart(2, '0')}`
    }

    // Prepare status filter
    let statusValue = ''
    if (this.filterVoucherStatus && this.filterVoucherStatus !== 'all') {
      statusValue = this.filterVoucherStatus
    }

    const payload = {
      payload: {
        options: {
          filter: 'status',
          value: statusValue,
          playerCardNumber: this.playerCard,
          startdate: startdate,
          enddate: enddate,
        },
        page: this.voucherPageIndex,
        limit: this.voucherPageSize,
        sortColumn: 'dateCreated',
        sortType: 'desc',
      },
    }

    this.report.getPlayerVouchers(payload).subscribe(
      (response: any) => {
        if (response && response.data) {
          this.voucherTotal = response.total || 0
          this.vouchers = response.data.map((voucher) => {
            return {
              // Display fields
              transactionType: 'Gaming Voucher',
              title: (voucher.propertyName || 'Gaming') + ' Voucher',
              status: this.mapVoucherStatus(voucher.status),
              amount: voucher.amount,
              amountWritten: this.convertAmountToWords(voucher.amount),

              // Regulatory fields
              licenseeName: voucher.licenseeName || this.metadata?.property?.licensee?.name || '',
              licenseeCity: voucher.licenseeCity || this.metadata?.property?.licensee?.city || '',
              licenseeState:
                voucher.licenseeState || this.metadata?.property?.licensee?.state || '',
              device: voucher.deviceId || voucher.printerNumber || '',
              dateIssuance: voucher.dateCreated,
              sequenceNumber: voucher.sequenceNo,
              validationNumber: voucher.validationNumber || '',
              validationNumberLeadingEdge:
                voucher.validationNumberLeadingEdge || voucher.validationNumber || '',
              uniqueIdentifier:
                voucher.uniqueIdentifier || voucher.voucherNumber || voucher.barCode,
              expirationDate: voucher.expiryDate,
              voucherNumber: voucher.voucherNumber,
            }
          })
          this.filterVouchers()
        } else {
          this.voucherTotal = 0
        }
      },
      (error) => {
        this.notification.error('Error', 'Failed to load vouchers')
        this.voucherTotal = 0
      },
    )
  }

  mapVoucherStatus(status: string): 'available' | 'redeemed' | 'cancelled' | 'expired' {
    const statusMap = {
      available: 'available',
      redeemed: 'redeemed',
      cancelled: 'cancelled',
      expired: 'expired',
    }
    return (statusMap[status?.toLowerCase()] || 'available') as
      | 'available'
      | 'redeemed'
      | 'cancelled'
      | 'expired'
  }

  convertAmountToWords(amount: string | number): string {
    if (!amount) return ''

    // Parse the amount, removing $ and commas
    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[$,]/g, '')) : amount

    if (isNaN(numAmount)) return ''

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
    const teens = [
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen',
      'Seventeen',
      'Eighteen',
      'Nineteen',
    ]
    const tens = [
      '',
      '',
      'Twenty',
      'Thirty',
      'Forty',
      'Fifty',
      'Sixty',
      'Seventy',
      'Eighty',
      'Ninety',
    ]
    const thousands = ['', 'Thousand', 'Million', 'Billion']

    const convertHundreds = (num: number): string => {
      let str = ''
      if (num > 99) {
        str += ones[Math.floor(num / 100)] + ' Hundred '
        num %= 100
      }
      if (num > 19) {
        str += tens[Math.floor(num / 10)] + ' '
        num %= 10
      } else if (num > 9) {
        str += teens[num - 10] + ' '
        return str.trim()
      }
      if (num > 0) {
        str += ones[num] + ' '
      }
      return str.trim()
    }

    // Split into dollars and cents
    const dollars = Math.floor(numAmount)
    const cents = Math.round((numAmount - dollars) * 100)

    if (dollars === 0 && cents === 0) {
      return 'Zero Dollars'
    }

    let result = ''

    // Convert dollars
    if (dollars > 0) {
      const parts: string[] = []
      let remaining = dollars
      let thousandIndex = 0

      while (remaining > 0) {
        const chunk = remaining % 1000
        if (chunk > 0) {
          const chunkWords = convertHundreds(chunk)
          const thousand = thousands[thousandIndex]
          parts.unshift(chunkWords + (thousand ? ' ' + thousand : ''))
        }
        remaining = Math.floor(remaining / 1000)
        thousandIndex++
      }

      result = parts.join(' ') + (dollars === 1 ? ' Dollar' : ' Dollars')
    }

    // Add cents if present
    if (cents > 0) {
      const centsWords = convertHundreds(cents)
      if (result) {
        result += ' and ' + centsWords + (cents === 1 ? ' Cent' : ' Cents')
      } else {
        result = centsWords + (cents === 1 ? ' Cent' : ' Cents')
      }
    }

    return result
  }
  getPDFReceipt(id: any) {
    return this.playerService.getPDFReceipt(id).subscribe(
      async (res) => {
        let dataslice = res.data[0].imageURL.split('/')

        if (dataslice[0] === 'https:') {
          const hiddenElement = document.createElement('a')
          hiddenElement.href = res.data[0].imageURL
          hiddenElement.target = '_blank'
          hiddenElement.click()
        } else {
          var base64 = res.data[0].imageURL
          const blob = this.base64toBlob(base64, 'application/pdf')
          const url = URL.createObjectURL(blob)
          const pdfwindow = window.open('')
          pdfwindow.document.write(
            "<iframe width = '100%' height= '100%' src='" + url + "' </iframe>",
          )
        }
      },
      (error) => {
        // return this.notification.error('Error', error.error.message)
        console.log(error.error.message)
      },
    )
  }
  viewReceiptDisabled = false
  isPHistoryVisible(data?): void {
    this.internalTransactionId = data.internalTransactionId
    this.gameID = data.transactionId
    this.timeStamp = data.transactionDateTime
    this.transactType = data.transactionTypeDesc
    this.fundSource = data.fundingSource
    this.fundDestination = data.fundingDestination
    this.amount =
      data.transactionType === 'CMS_WITHDRAWAL'
        ? data.withdrawalsToFundingSource
        : data.transactionType === 'CMS_DEPOSIT'
          ? data.depositToGamingActivity
          : data.adjustments
    this.processBy = data.processedBy
    this.patronStatus = data.transactionStatus
    this.reason = data.reason
    this.playerApproved = data.approvedBy
    this.PlayerActivityHistoryModal = true
    if (this.patronStatus === 'Failed' || this.transactType != 'Adjustment') {
      this.viewReceiptDisabled = true
    } else {
      this.viewReceiptDisabled = false
    }
  }
  CancelPHistory(): void {
    this.internalTransactionId = ''
    this.patronStatus = ''
    this.gameID = ''
    this.reason = ''
    this.playerApproved = ''
    this.timeStamp = ''
    this.transactType = ''
    this.fundSource = ''
    this.fundDestination = ''
    this.amount = ''
    this.processBy = ''
    this.PlayerActivityHistoryModal = false
  }
  viewReceipt(): void {
    this.getPDFReceipt(this.internalTransactionId)
    this.PlayerActivityHistoryModal = false
  }
  showErrorMessage() {
    this.notification.error(
      'Error',
      'Missing Information: Either Date Range or Filter By and Search should be filled up.',
    )
  }
  disabledFutureDate = (current: Date): boolean => {
    return current && current > new Date()
  }

  get voucherSpan() {
    return this.listType == 'list' ? 24 : 8
  }

  getCustomersUrl(): string {
    const category = this.inferCategoryFromUrl()
    return `/${category}/customers`
  }

  private inferCategoryFromUrl(): string {
    const url = this.router.url
    const urlSegments = url.split('/')
    const segment = urlSegments.find(
      (s) => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }

  getMaskedNumber(phone: string): string {
    const digits = phone.replace(/\D/g, '')
    return '*'.repeat(digits.length - 4) + digits.slice(-4)
  }
}

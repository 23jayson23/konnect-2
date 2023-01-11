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

  tabsWithPermissions = []
  subTabsWithPermissions = []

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

  replaceTable(data) {
    if (this.tabSelected === '1') {
      this.filtered_wageringBalanceSummaryOverall = data
    } else if (this.tabSelected === '2') {
      this.filtered_wageringDetailedReport = data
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
}

import { Router, ActivatedRoute } from '@angular/router'
import { reportService } from 'src/app/services/report'
import { Permission } from 'src/app/services/permission/index'
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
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
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { MiscFunctions } from 'src/app/misc'
import { ConfigService } from 'src/app/services/config.service'
import { PrintService } from 'src/app/services/print.service'

import { Chart, ChartType, registerables } from 'chart.js'
Chart.register(...registerables)

@Component({
  standalone: false,
  selector: 'app-dashboard-table',
  templateUrl: './dashboard-table.component.html',
  styleUrls: ['./dashboard-table.component.scss'],
})
export class DashboardTableComponent implements OnInit {
  @ViewChild('barCanvas', { static: false }) doughnutCanvas: ElementRef
  doughnutChart: Chart
  graphList: any = {
    PatronReport: [],
    Transactions: [],
    Fee: [],
  }
  total: any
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
    private printService: PrintService,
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
  activeTab = 'report'
  dateRange: any = [Date, Date]
  filtered_CMSDetails: any = []
  filtered_wageringBalanceSummaryOverall: any = []

  filterBy: [] = []
  defFilterBy: any = []
  keyword: any = ''
  table: any = []
  filteredTable: any = []
  playerFilter: any
  tabSelected: any
  selectedCols = []
  report_title: any = ''
  report_fields: any = []
  report_data: any = []
  report_total: any = []
  dateHeader: any = ''
  selectedProperty = 'all'

  transactionList = [0, 0, 0]
  transactionTotal = 0

  tabsWithPermissions = []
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

  CMSDetailsColumn = [
    {
      title: 'Property ID',
      dataIndex: 'PROPERTY_ID',
      sortFn: (a, b) => a.PROPERTY_ID - b.PROPERTY_ID,
      class: 'text-center',
    },
    {
      title: 'Property Name',
      dataIndex: 'PROPERTY_NAME',
      sortFn: (a, b) => a.PROPERTY_NAME - b.PROPERTY_NAME,
      class: 'text-center',
    },
    {
      title: 'Player Card Number',
      dataIndex: 'PLAYER_CARD_NUMBER',
      sortFn: (a, b) => a.PLAYER_CARD_NUMBER - b.PLAYER_CARD_NUMBER,
      class: 'text-center',
    },
    {
      title: 'Player First Name',
      dataIndex: 'FIRST_NAME',
      sortFn: (a, b) => a.FIRST_NAME - b.FIRST_NAME,
      class: 'text-center',
    },
    {
      title: 'Player Last Name',
      dataIndex: 'LAST_NAME',
      sortFn: (a, b) => a.LAST_NAME - b.LAST_NAME,
      class: 'text-center',
    },
    {
      title: 'Transaction Type',
      dataIndex: 'TRANSACTION_TYPE',
      sortFn: (a, b) => a.TRANSACTION_TYPE - b.TRANSACTION_TYPE,
      class: 'text-center',
    },
    {
      title: 'Amount',
      dataIndex: 'AMOUNT',
      sortFn: (a, b) => a.AMOUNT - b.AMOUNT,
      class: 'text-center',
    },
    {
      title: 'Date Transaction',
      dataIndex: 'DATE_TRANSACTION',
      class: 'text-center',
      sortFn: (a, b) =>
        new Date(a.DATE_TRANSACTION).getTime() - new Date(b.DATE_TRANSACTION).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'STATUS',
      sortFn: (a, b) => a.STATUS - b.STATUS,
      class: 'text-center',
    },
  ]

  transactionStatus = [
    {
      title: 'Property',
      dataIndex: 'property',
      sortFn: (a, b) => a.property - b.property,
    },
    {
      title: 'No',
      dataIndex: 'no',
      sortFn: (a, b) => a.no.localeCompare(b.no),
    },
  ]
  filtered_transactionStatus = []
  CMSDetailsData = []

  psrData = []
  today = new Date()
  yesterday = new Date()
  version: any = ''
  disabledDate = (current: Date): boolean =>
    // Can not select days before today and today
    differenceInCalendarDays(current, this.yesterday) > 0
  status = [
    { code: 'activeTrans', desc: 'Active', color: '#543D8A' },
    { code: 'cancelledTrans', desc: 'Cancelled', color: '#EB4E4E' },
    { code: 'pendingTrans', desc: 'Pending', color: '#F4B740' },
  ]

  selectedCategory: any = 'Active'
  ngOnInit(): void {
    this.metadata = this.config.getMetadataConfig()
    this.activatedRoute.params.subscribe((params) => {
      this.changeTab(params.id)
    })

    this.getVersion()
  }

  getVersion() {
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
        ? ''
        : this.config.getVersion()
    }`
    // return this.report.releaseVersion().subscribe(async (data: any) => {
    //   if (data.data[0].BUILD) this.version = 'v' + data.data[0].BUILD
    // })
  }

  ngAfterViewInit() {
    this.graphDisplay()
  }

  currentSize: any
  currentIndex: any

  doc_gen = ''
  updateDateTime() {
    this.doc_gen = moment().format('MMMM-DD-YYYY HH:mm:ss').replace(/(-)/g, ' ')
  }

  changeTab(tab) {
    this.filteredTable = []
    this.defFilterBy = []
    this.keyword = ''
    this.dateRange = []
    this.filterBy = []
    this.report_fields = this.CMSDetailsColumn
    this.CMSDetails()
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
      this.report_fields.map((e) => {
        let data = e.dataIndex.replace(/currency/gi, '')
        this.defFilterBy.push(data)
      })
    }
    this.selectedStat = api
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
  CMSDetails() {
    this.setOptions()
    this.store.dispatch(
      new ReportActions.CMSDetails({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
      }),
    )
    this.store.pipe(select(Reducers.CMSDetails)).subscribe((state) => {
      const dataList = state.CMSDetails
      setTimeout(() => {
        if (dataList) {
          this.transactionList = [
            parseInt(dataList.activeTrans),
            parseInt(dataList.cancelledTrans),
            parseInt(dataList.pendingTrans),
          ]
          this.report_total =
            this.transactionList[0] + this.transactionList[1] + this.transactionList[2]
          this.pageTotal =
            this.transactionList[0] + this.transactionList[1] + this.transactionList[2]
          this.CMSDetailsData = dataList.cmsTransactionsList
          this.filtered_CMSDetails = this.CMSDetailsData
          this.transactionTotal = this.transactionList.reduce((total, count) => (total += count), 0)

          this.graphDisplay()
        }
      }, 250)
    })
  }

  replaceTable(data) {
    if (this.tabSelected === '1') {
      this.filtered_wageringBalanceSummaryOverall = data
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
      ? fuse.search(this.keyword).map((item) => {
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
        ? table.filter((a) => {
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
      let isNumber = this.dataNumbers.find((element) => element == this.sortField) ? true : false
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
    this.report
      .CMSDetails({
        payload: {
          limit: this.pageTotal,
          page: 1,
          options: this.options,
        },
      })
      .subscribe(
        async (data: any) => {
          let list = data.data[0].cmsDetails.cmsTransactionsList
          this.report_total = list.length
          this.JsonTable = list.map((v) => {
            v.FIRST_NAME = typeof v.FIRST_NAME != 'object' ? v.FIRST_NAME : ''
            v.LAST_NAME = typeof v.LAST_NAME != 'object' ? v.LAST_NAME : ''
            v.TRANSACTION_TYPE = typeof v.TYPE != 'object' ? v.TYPE.replace('_', ' ') : ''
            v.PROPERTY_ID = typeof v.PROPERTY_ID != 'object' ? v.PROPERTY_ID : ''
            v.AMOUNT = typeof v.AMOUNT != 'object' ? v.AMOUNT : ''
            v.DATE_TRANSACTION = typeof v.DATE_TRANSACTION != 'object' ? v.DATE_TRANSACTION : ''
            v.PLAYER_CARD_NUMBER =
              typeof v.PLAYER_CARD_NUMBER != 'object' ? v.PLAYER_CARD_NUMBER : ''
            v.PROPERTY_NAME = typeof v.PROPERTY_NAME != 'object' ? v.PROPERTY_NAME : ''
            v.STATUS = v.STATUS == 'A' ? 'Active' : v.STATUS == 'P' ? 'Pending' : 'Cancelled'
            // v.DATE_TRANSACTION = moment(v.DATE_TRANSACTION)
            v.AMOUNT = this.currencyPipe.transform(v.AMOUNT, 'USD', 'symbol', '1.2-2')

            return v
          })
          this.loadingJson = false
          this.downloading = false

          this.JsonFields = this.CMSDetailsColumn.map((a) => {
            return a.title
          })
          this.JsonTable.forEach((element) => {
            this.JsonData += this.CMSDetailsColumn.map((a) => {
              return element[a.dataIndex]
            })
            this.JsonData += '\n'
          })
          this.printCSV(title, pdf)
        },
        (err) => {
          this.notification.warning('Download Failed', `Please try again.`)
          this.downloading = false
        },
      )
    this.report_title = title
  }
  overallPMF: any
  formattedDate: any
  JsonToCSV(title, pdf?) {
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10) // Format: YYYY-MM-DD

    this.downloading = true
    this.setOptions()
    this.setJson(title, pdf)
  }

  printCSV(title, pdf?) {
    this.updateDateTime()

    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''
    const cols = this.JsonFields.length - 2
    const comma = ','

    var csvStr = ''
    csvStr += 'Version Number: ' + this.version + '\n'
    csvStr += 'Date/Time Period: as of ' + this.doc_gen + '\n'
    csvStr += 'Document Generated: ' + this.doc_gen + '\n'
    csvStr += '\n'
    csvStr += title + '\n\n'

    if (start && end) {
      this.dateHeader = 'From ' + start + ' To ' + end + '\n'
      csvStr += this.dateHeader
    }

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)
    this.report_data = this.JsonTable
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
          this.printService.print({
            printSectionId: 'reportpdf',
            printTitle:
              this.report_title +
              ' - ' +
              this.metadata.title +
              ' ' +
              this.version +
              ' ' +
              this.formattedDate,
            useExistingCss: true,
          })
        }
      }, 500)
    }
  }

  sortField: any
  sortOrder: any

  onQueryParamsChange(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find((item) => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField = sortField
    this.sortOrder = sortOrder
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    this.changeTab(this.tabSelected)
  }

  graphDisplay() {
    var ctx = document.getElementById('doughnutCanvas')
    //custom plugin for chart center text
    let data = []
    // const label = this.metadata.dashboard.doughnut.labels
    const label = this.status
    label.map((a) => {
      if (this.graphList.PatronReport[a.code] > 0) data.push(this.graphList.PatronReport[a.code])
      else data.push(0)
    })
    let nlabels = []
    this.status.map((a) => {
      nlabels.push(a.desc)
    })
    this.total = data.reduce((a, b) => a + b, 0)

    const config = {
      type: 'bar' as ChartType,
      data: {
        labels: nlabels,
        datasets: [
          {
            // data: data ? data : [],
            data: this.transactionList,
            backgroundColor: ['#543D8A', '#EB4E4E', '#F4B740'],
            rotation: 90,
            borderWidth: 0,
            hoverOffset: 10,
          },
        ],
      },
      options: {
        plugins: {
          legend: {
            display: false,
          },
        },
      },
    }

    if (this.doughnutChart) this.doughnutChart.destroy()
    this.doughnutChart = new Chart(this.doughnutCanvas.nativeElement, config)
  }
}

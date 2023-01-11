import { getReportFeeActivity } from '../../../store/report/reducers'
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
import { NzNotificationService } from 'ng-zorro-antd'
import { MiscFunctions } from 'src/app/misc'
import { ConfigService } from 'src/app/services/config.service'

import { Chart, ChartType, registerables } from 'chart.js'
Chart.register(...registerables)

@Component({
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
  ) {
    this.metadata = this.config.getMetadataConfig()
  }
  hasPdf = false
  pageSize = 10
  pageTotal = 0
  pageIndex = 1
  pageOptions = []
  loading: boolean = false
  downloading: boolean = false
  activeTab = 'report'
  dateRange: any = [Date, Date]
  filtered_playerActivity: any = []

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

  tot_arr = [
    {
      code: 'CurrentDate',
      name: 'Current Day',
    },
    {
      code: 'MonthToDate',
      name: 'Month To Date',
    },
    {
      code: 'YearToDate',
      name: 'Year To Date',
    },
    {
      code: 'PrevYearToDate',
      name: 'Previous Year To Date',
    },
    {
      code: 'GrandTotal',
      name: 'Grand Total',
    },
  ]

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

  playerActivity = [
    {
      title: 'Property ID',
      dataIndex: 'property_id',
      sortFn: (a, b) => a.property_id - b.property_id,
    },
    {
      title: 'Property Name',
      dataIndex: 'PropertyName',
      sortFn: (a, b) => a.propertyname.localeCompare(b.propertyname),
    },
    {
      title: 'Player Card Number',
      dataIndex: 'player_card_number',
      sortFn: (a, b) => a.player_card_number.localeCompare(b.player_card_number),
    },
    {
      title: 'First Name',
      dataIndex: 'FirstName',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
    },
    {
      title: 'Last Name',
      dataIndex: 'LastName',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
    },
    {
      title: 'Type',
      dataIndex: 'TRANSACTION_TYPE_CODE',
      sortFn: (a, b) => a.kind.localeCompare(b.kind),
    },
    {
      title: 'Amount',
      dataIndex: 'TRANSACTION_AMOUNT',
      className: 'amount',
      sortFn: (a, b) => a.amount - b.amount,
      class: 'text-right',
    },
    {
      title: 'Date Transaction',
      dataIndex: 'TRANSACTION_CREATE_DATE',
      sortFn: (a, b) =>
        new Date(a.TRANSACTION_CREATE_DATE).getTime() -
        new Date(b.TRANSACTION_CREATE_DATE).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      className: 'status',
      sortFn: (a, b) => a.status - b.status,
      class: 'text-right',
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
  playerActivityData = []

  psrData = []
  today = new Date()
  yesterday = new Date()
  version: any = ''
  disabledDate = (current: Date): boolean =>
    // Can not select days before today and today
    differenceInCalendarDays(current, this.yesterday) > 0
  status = [
    { code: 'Active', desc: 'Success', color: '#1BDA7E' },
    { code: 'For Signing Agreement', desc: 'Failed', color: '#1BDA7E' },
    { code: 'Declined', desc: 'Declined', color: '#1BDA7E' },
    // { code: 'Refused', desc: 'Refused' },
    { code: 'Blocked', desc: 'Blocked', color: '#1BDA7E' },
  ]

  selectedCategory: any = 'Success'
  ngOnInit(): void {
    const DATA_COUNT = 7
    const NUMBER_CFG = { count: DATA_COUNT, min: -100, max: 100 }
    this.metadata = this.config.getMetadataConfig()
    const labels = ['Success']
    const data = {
      labels: labels,
      datasets: [
        {
          label: 'Dataset 1',
          data: [10],
          borderColor: 'red',
          backgroundColor: 'red',
        },
        {
          label: 'Dataset 2',
          data: [20],
          borderColor: 'blue',
          backgroundColor: 'blue',
        },
      ],
    }
    this.activatedRoute.params.subscribe(params => {
      console.log(params)
      this.changeTab(params.id)
    })
  }

  ngAfterViewInit() {
    this.graphDisplay()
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
      console.log(this.tabSelected)
      // this.getReportWageringBalanceSummaryOverall()
      // this.report_fields = this.playerActivity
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
      const dataList = state.ReportPlayerActivity
      setTimeout(() => {
        if (dataList) {
          this.report_total = dataList.Totaldata
          this.pageTotal = dataList.total
          this.playerActivityData = dataList.data
          this.filtered_playerActivity = this.playerActivityData
          this.filtered_playerActivity.sort((a, b) => {
            return new Date(`${a.TRANSACTION_CREATE_DATE}`).getTime() >
              new Date(`${b.TRANSACTION_CREATE_DATE}`).getTime()
              ? -1
              : 1
          })
        }
      }, 250)
    })
  }
  filterTablePlayerActivity() {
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
        this.onChange(this.dateRange, this.playerActivityData)
      } else {
        this.filtered_playerActivity = this.playerActivityData
      }

      const lists = this.filtered_playerActivity
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists

      this.filtered_playerActivity = this.filteredTable
    } else {
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.playerActivityData)
      } else {
        this.getReportWageringBalanceSummaryOverall()
      }
    }
  }

  replaceTable(data) {
    if (this.tabSelected === '1') {
      this.filtered_playerActivity = data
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
            this.report_total = data.Totaldata
            this.JsonTable = data.data.map(v => {
              v.accountingdate = v.accountingdate
                ? moment(v.accountingdate).format('YYYY-MM-DD')
                : ''
              v.datecreated = v.datecreated
                ? moment(v.datecreated).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.datemodified = v.datemodified
                ? moment(v.datemodified).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.TRANSACTION_CREATE_DATE = v.TRANSACTION_CREATE_DATE
                ? moment(v.TRANSACTION_CREATE_DATE).format('YYYY-MM-DD hh:mm:ss A')
                : ''
              v.amount = v.debit - v.credit
              v.TRANSACTION_AMOUNT = this.misc.transformCurrency(v.TRANSACTION_AMOUNT)

              return v
            })
            this.loadingJson = false
            this.downloading = false

            this.JsonFields = this.playerActivity.map(a => {
              return a.title
            })
            this.JsonTable.forEach(element => {
              this.JsonData += this.playerActivity.map(a => {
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

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)

    if (this.report_total) {
      csvStr += '\n\n Total : \n'
      this.tot_arr.forEach(t => {
        csvStr += t['name'] + ',' + this.misc.transformCurrency(this.report_total[t['code']]) + '\n'
      })
    }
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

  graphDisplay() {
    var ctx = document.getElementById('doughnutCanvas')
    //custom plugin for chart center text
    let data = []
    // const label = this.metadata.dashboard.doughnut.labels
    const label = this.status
    label.map(a => {
      if (this.graphList.PatronReport[a.code] > 0) data.push(this.graphList.PatronReport[a.code])
      else data.push(0)
    })
    let nlabels = []
    this.status.map(a => {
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
            data: [60, 20, 20, 10],
            backgroundColor: this.metadata.dashboard.doughnut.backgroundColors,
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

import { playerService } from 'src/app/services/player'
import { Permission } from 'src/app/services/permission/index'
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { select, Store } from '@ngrx/store'
import * as PlayerActions from 'src/app/store/player/actions'
import * as ReportActions from 'src/app/store/report/actions'
import * as Reducers from 'src/app/store/reducers'
import { Chart, ChartType, registerables } from 'chart.js'
import { NzNotificationService } from 'ng-zorro-antd'
import { DatePipe, CurrencyPipe } from '@angular/common'
import * as moment from 'moment'
import { ConfigService } from 'src/app/services/config.service'
import {
  endOfMonth,
  endOfWeek,
  getMonth,
  startOfMonth,
  startOfWeek,
  startOfYear,
  endOfYear,
} from 'date-fns'
Chart.register(...registerables)

declare var require: any
const data: any = require('./data.json')

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  @ViewChild('doughnutCanvas', { static: false }) doughnutCanvas: ElementRef
  doughnutChart: Chart
  isPopoverOpen: boolean = false
  newList: any = 0
  oldList: any = 0
  transactions: any = 0
  chartData = data
  chartOptions: any = {}
  chartCardData = data.chartCardData
  chartCardGraphOptions: object
  paymentAccountsData = data.paymentAccountsData
  paymentCardsData = data.paymentCardsData
  paymentTransactionsData = data.paymentTransactionsData
  pricingItemData = data.pricingItemData
  referalsData = data.referalsData
  sortNameReferals = null
  sortValueReferals = null
  filterBy = 'all'
  filterByDesc = 'All'
  total = '1009'
  graphList: any = {
    PatronReport: [],
    Transactions: [],
    Fee: [],
  }
  status = [
    { code: 'Active', desc: 'Success', color: '#1BDA7E' },
    { code: 'For Signing Agreement', desc: 'Failed', color: '#1BDA7E' },
    { code: 'Declined', desc: 'Declined', color: '#1BDA7E' },
    // { code: 'Refused', desc: 'Refused' },
    { code: 'Blocked', desc: 'Blocked', color: '#1BDA7E' },
  ]
  dateBy = [
    { code: 'all', value: 'All' },
    { code: 'today', value: 'Today' },
    { code: 'yesterday', value: 'Yesterday' },
    { code: 'thisweek', value: 'This Week' },
    { code: 'lastweek', value: 'Last Week' },
    { code: 'thismonth', value: 'This Month' },
    { code: 'lastmonth', value: 'Last Month' },
    { code: 'thisyear', value: 'This Year' },
    { code: 'lastyear', value: 'Last Year' },
    { code: 'daterange', value: 'Date Range' },
  ]
  dateTo: any = ''
  dateFrom: any = ''
  metadata
  constructor(
    private store: Store<any>,
    public permission: Permission,
    private playerService: playerService,
    private notification: NzNotificationService,
    public currencyPipe: CurrencyPipe,
    private config: ConfigService,
  ) {
    this.metadata = this.config.getMetadataConfig()
    this.chartCardGraphOptions = {
      options: {
        axisX: {
          showLabel: false,
          showGrid: false,
          offset: 0,
        },
        axisY: {
          showLabel: false,
          showGrid: false,
          offset: 0,
        },
        showArea: true,
        high: {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        },
        chartPadding: {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        },
        fullWidth: true,
        height: '110px',
        showPoint: false,
      },
      low: 20,
      type: 'Line',
    }
  }
  ngOnInit() {
    this.loadAll({
      from: '',
      to: '',
    })
    this.filterByDesc = this.dateBy.find(({ code }) => code === this.filterBy).value
  }
  loadAll(date) {
    this.getPatronStatus(date)
    this.getTotalFee(date)
    this.getPaymentInfo(date)
  }
  ngAfterViewInit() {}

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
    const centerText = {
      id: 'centerText',
      beforeDraw: chart => {
        if (chart) {
          const ctx = chart.ctx
          var centerX = (chart.chartArea.left + chart.chartArea.right) / 2
          var centerY = (chart.chartArea.top + chart.chartArea.bottom) / 2
          ctx.fillStyle = this.metadata.dashboard.doughnut.centerTextFill
          ctx.font = this.metadata.dashboard.doughnut.centerTextLabelStyle
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(this.metadata.dashboard.doughnut.centerTextLabel, centerX, centerY - 10)
          ctx.font = "bold 34px 'Work Sans'"
          ctx.fillText(this.total, centerX, centerY + 10)
        }
      },
    }

    const config = {
      type: 'doughnut' as ChartType,
      data: {
        labels: nlabels,
        datasets: [
          {
            // data: data ? data : [],
            data: ['60', '20', '20', '10'],
            backgroundColor: ['#1BDA7E', '#EB4E4E', '#F4B740', '#A69E9E'],
            // backgroundColor: this.metadata.dashboard.doughnut.backgroundColors,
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
      plugins: [centerText],
    }
    if (this.doughnutChart) this.doughnutChart.destroy()
    this.doughnutChart = new Chart(this.doughnutCanvas.nativeElement, config)
  }
  selectDate() {
    const datefrom = new Date()
    const dateto = new Date()
    const firstd = startOfMonth(new Date())
    const endd = endOfMonth(new Date())
    const sWeek = startOfWeek(new Date(), { weekStartsOn: 1 })
    const eWeek = endOfWeek(new Date(), { weekStartsOn: 1 })
    const firstDay = new Date(datefrom.getFullYear(), datefrom.getMonth(), 1)
    const lastDay = new Date(datefrom.getFullYear(), datefrom.getMonth() + 1, 0)
    const syear = startOfYear(new Date())

    this.filterByDesc = this.dateBy.find(({ code }) => code === this.filterBy).value

    switch (this.filterBy) {
      case 'today':
        this.dateFrom = datefrom
        this.dateTo = dateto
        break
      case 'yesterday':
        this.dateFrom = datefrom.setDate(datefrom.getDate() - 1)
        this.dateTo = dateto.setDate(dateto.getDate() - 1)
        break
      case 'thisweek':
        this.dateFrom = sWeek
        this.dateTo = eWeek
        break
      case 'lastweek':
        this.dateFrom = sWeek.setDate(sWeek.getDate() - 7)
        this.dateTo = eWeek.setDate(eWeek.getDate() - 7)
        break
      case 'thismonth':
        this.dateFrom = firstDay
        this.dateTo = lastDay
        break
      case 'lastmonth':
        this.dateFrom = firstd.setMonth(firstd.getMonth() - 1)
        const emonth = endOfMonth(this.dateFrom)
        this.dateTo = emonth
        break
      case 'thisyear':
        this.dateFrom = syear.setFullYear(syear.getFullYear())
        this.dateTo = dateto
        break
      case 'lastyear':
        this.dateFrom = syear.setFullYear(syear.getFullYear() - 1)
        const eyear = endOfYear(this.dateFrom)
        this.dateTo = eyear
        break
      case 'daterange':
      case 'all':
        this.dateFrom = ''
        this.dateTo = ''
        break
    }

    if (this.filterBy != 'daterange') {
      this.isPopoverOpen = false
      this.show()
    }
  }
  getPatronStatus(date) {
    this.graphList.PatronReport = []
    return this.playerService.getPatronStatus(date).subscribe(
      async (data: any) => {
        let val = data.data[0]
        this.status.map(a => {
          this.graphList.PatronReport[a.code] = val[a.code]
        })
        this.graphList.PatronReport['Blc'] = val['Blc']
        this.graphList.PatronReport['Active'] += val['Blc']
        this.graphDisplay()
      },
      err => {
        this.graphDisplay()
      },
    )
  }
  getTotalFee(date) {
    return this.playerService.getTotalFee(date).subscribe(async (data: any) => {
      data.data.map(a => {
        this.graphList.Transactions = a
      })
    })
  }
  getPaymentInfo(date) {
    return this.playerService.getPaymentInfo(date).subscribe(async (data: any) => {
      data.data.map(a => {
        this.graphList.Fee = a
      })
    })
  }
  show() {
    this.graphList = {
      PatronReport: [],
      Transactions: [],
      Fee: [],
    }
    if (this.dateFrom && this.dateTo) {
      this.dateFrom = moment(this.dateFrom).format('YYYY-MM-DD')
      this.dateTo = moment(this.dateTo).format('YYYY-MM-DD')
    }
    const daterange = { from: this.dateFrom, to: this.dateTo }
    this.loadAll(daterange)
  }
}

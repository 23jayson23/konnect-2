import { playerService } from 'src/app/services/player'
import { Permission } from 'src/app/services/permission/index'
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { select, Store } from '@ngrx/store'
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

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  CMSData = {
    properties: [],
    total: 0,
  }
  CMSDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  propertySelected = 'all'
  CMSTooltip = []
  CMSTooltipData = []
  @ViewChild('doughnutCanvas', { static: false }) doughnutCanvas: ElementRef
  doughnutChart: Chart
  isPopoverOpen: boolean = false
  filterBy = 'all'
  filterByDesc = 'All'
  total = '0'
  graphList: any = {}
  status = [
    { code: 'activeTrans', desc: 'Active', color: '#1BDA7E' },
    { code: 'pendingTrans', desc: 'Pending', color: '#1BDA7E' },
    { code: 'cancelledTrans', desc: 'Cancelled', color: '#1BDA7E' },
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
  totalDashboard = { value: '40', percent: '(40%)' }
  props = []
  constructor(
    private store: Store<any>,
    public permission: Permission,
    private playerService: playerService,
    private notification: NzNotificationService,
    public currencyPipe: CurrencyPipe,
    private config: ConfigService,
  ) {
    this.metadata = this.config.getMetadataConfig()
  }
  ngOnInit() {
    this.loadAll({
      from: '',
      to: '',
    })
    this.filterByDesc = this.dateBy.find(({ code }) => code === this.filterBy).value
  }
  loadAll(date) {
    this.getCMSStatus()
    this.getCMSAmount()
  }
  ngAfterViewInit() {}

  graphDisplay() {
    //custom plugin for chart center text
    let data = []
    // const label = this.metadata.dashboard.doughnut.labels
    const label = this.status
    label.map(a => {
      if (this.graphList.CMS[a.code] > 0) data.push(this.graphList.CMS[a.code])
      else data.push(0)
    })
    let nlabels = []
    this.status.map(a => {
      nlabels.push(a.desc)
    })
    this.total = data.reduce((a, b) => a + b, 0)

    const getOrCreateTooltip = chart => {
      let tooltipEl = chart.canvas.parentNode.querySelector('div')

      if (!tooltipEl) {
        tooltipEl = document.createElement('div')
        tooltipEl.style.background = 'white'
        tooltipEl.style.maxWidth = '200px'
        tooltipEl.style.width = '100%'
        tooltipEl.style.zIndex = '999999'
        tooltipEl.style.boxShadow = '0px 0px 5px 0px #00000040'
        tooltipEl.style.borderRadius = '3px'
        tooltipEl.style.color = 'black'
        tooltipEl.style.opacity = 1
        tooltipEl.style.pointerEvents = 'none'
        tooltipEl.style.position = 'absolute'
        tooltipEl.style.transform = 'translate(-50%, 0)'
        tooltipEl.style.transition = 'all .1s ease'

        const table = document.createElement('table')
        table.style.margin = '0px'

        tooltipEl.appendChild(table)
        chart.canvas.parentNode.appendChild(tooltipEl)
      }

      return tooltipEl
    }

    const externalTooltipHandler = context => {
      // Tooltip Element
      const { chart, tooltip } = context
      const tooltipEl = getOrCreateTooltip(chart)
      document.querySelector('#tooltipData').classList.remove('hidden')

      // Hide if no tooltip
      if (tooltip.opacity === 0) {
        tooltipEl.style.opacity = 0
        return
      }

      // Set Text
      if (tooltip.body) {
        const titleLines = tooltip.title || []
        const bodyLines = tooltip.body.map(b => b.lines[0])
        const activeData = tooltip.dataPoints[0]

        titleLines.forEach(title => {
          //you can set dynamic values here
        })

        this.CMSDashboard = {
          transaction: activeData.label,
          total: {
            value: activeData.raw,
            percent: ((activeData.raw / this.CMSData.total) * 100).toFixed(0),
          },
        }

        this.CMSTooltip.map(t => {
          if (t.transaction == activeData.label) {
            t.data.map(c => {
              c.percent = ((parseInt(c.count) / activeData.raw) * 100).toFixed(0)
              c.percent = !isNaN(c.percent) ? c.percent : 0
            })
            this.CMSTooltipData = t.data
          }
        })

        const tableBody = document.createElement('tbody')
        bodyLines.forEach((body, i) => {
          const colors = tooltip.labelColors[i]
          let elements = Array.from(
            document.getElementsByClassName('text-data-color') as HTMLCollectionOf<HTMLElement>,
          )
          for (let i = 0; i < elements.length; i++) {
            elements[i].style.color = colors.backgroundColor
          }
          let data = document.getElementById('tooltipData')
          tableBody.appendChild(data)
        })

        const tableRoot = tooltipEl.querySelector('table')

        // Remove old children
        while (tableRoot.firstChild) {
          tableRoot.firstChild.remove()
        }

        // Add new children
        tableRoot.appendChild(tableBody)
      }

      const { offsetLeft: positionX, offsetTop: positionY } = chart.canvas

      // Display, position, and set styles for font
      tooltipEl.style.opacity = 1
      tooltipEl.style.left = positionX + tooltip.caretX + 'px'
      tooltipEl.style.top = positionY + tooltip.caretY + 'px'
      tooltipEl.style.font = tooltip.options.bodyFont.string
      tooltipEl.style.padding = tooltip.options.padding + 'px ' + tooltip.options.padding + 'px'
    }

    const config = {
      type: 'doughnut' as ChartType,
      data: {
        labels: nlabels,
        datasets: [
          {
            data: [
              this.graphList.CMS[0].count,
              this.graphList.CMS[1].count,
              this.graphList.CMS[2].count,
            ],
            backgroundColor: ['#1BDA7E', '#F4B740', '#EB4E4E'],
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
          tooltip: {
            enabled: false,
            external: externalTooltipHandler,
          },
        },
      },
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
  getCMSStatus(e?) {
    this.graphList.CMS = []
    let filter = e != 'all' ? { filter: e } : {}

    return this.playerService.getCMSStatus(filter).subscribe(async (data: any) => {
      let cms = data.data[0]

      this.CMSData = {
        properties: cms.dashboard_cmsList,
        total: data.total,
      }

      this.graphList.CMS = [
        {
          code: 'activeTrans',
          count: cms.activeTrans.total,
        },
        {
          code: 'pendingTrans',
          count: cms.pendingTrans.total,
        },
        {
          code: 'cancelledTrans',
          count: cms.cancelledTrans.total,
        },
      ]

      this.CMSTooltip = [
        {
          transaction: 'Active',
          data: cms.activeTrans.cmsList,
        },
        {
          transaction: 'Pending',
          data: cms.pendingTrans.cmsList,
        },
        {
          transaction: 'Cancelled',
          data: cms.cancelledTrans.cmsList,
        },
      ]

      this.graphDisplay()
    })
  }
  getCMSAmount() {
    return this.playerService.getCMSAmount().subscribe(async (data: any) => {})
  }
  show() {
    this.graphList = {
      CMS: [],
    }
    if (this.dateFrom && this.dateTo) {
      this.dateFrom = moment(this.dateFrom).format('YYYY-MM-DD')
      this.dateTo = moment(this.dateTo).format('YYYY-MM-DD')
    }
    const daterange = { from: this.dateFrom, to: this.dateTo }
    this.loadAll(daterange)
  }
}

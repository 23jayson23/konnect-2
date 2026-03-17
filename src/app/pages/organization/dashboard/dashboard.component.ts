import { playerService } from 'src/app/services/player'
import { Permission } from 'src/app/services/permission/index'
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { Chart, ChartType, registerables } from 'chart.js'
import { NzNotificationService } from 'ng-zorro-antd/notification'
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
  standalone: false,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  @ViewChild('CMSCanvas', { static: false }) CMSCanvas: ElementRef
  @ViewChild('WalletCanvas', { static: false }) WalletCanvas: ElementRef

  CMSChart: Chart
  WalletChart: Chart

  CMSData = { properties: [], total: 0 }
  CMSCashInData = { properties: [], total: 0 }
  CMSCashOutData = { properties: [], total: 0 }
  WalletData = { properties: [], total: 0 }
  WalletCashInData = { properties: [], total: 0 }
  WalletCashOutData = { properties: [], total: 0 }

  CMSDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  CMSCashInDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  CMSCashOutDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  WalletDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  WalletCashInDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }
  WalletCashOutDashboard = {
    transaction: '',
    total: {
      value: '0',
      percent: '(0%)',
    },
  }

  CMSPropertySelected = 'all'
  WalletPropertySelected = 'all'

  CMSTooltip = []
  CMSTooltipData = []

  WalletTooltip = []
  WalletTooltipData = {
    propertyName: '',
    count: 0,
    percent: '0',
  }

  isPopoverOpen: boolean = false
  filterBy = 'all'
  filterByDesc = 'All'
  total = '0'
  graphList: any = {}
  CMSStatus = [
    { code: 'activeTrans', desc: 'Active', color: '#543D8A' },
    { code: 'cancelledTrans', desc: 'Cancelled', color: '#EB4E4E' },
    { code: 'pendingTrans', desc: 'Pending', color: '#F4B740' },
  ]
  WalletStatus = [
    { code: 'KOIN', desc: 'Koin', color: '#543D8A' },
    { code: 'MARKERTRAX', desc: 'MarkerTrax', color: '#A182ED' },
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
    this.getWalletStatus()
    this.getCMSAmount()
    this.getWalletAmount()
  }
  ngAfterViewInit() {}

  tooltipElement(chart) {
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

  graphCMSDisplay() {
    let data = []
    const CMSLabel = this.CMSStatus
    CMSLabel.map((a) => {
      if (this.graphList.CMS[a.code] > 0) data.push(this.graphList.CMS[a.code])
      else data.push(0)
    })
    let CMSLabels = []
    this.CMSStatus.map((a) => CMSLabels.push(a.desc))

    this.total = data.reduce((a, b) => a + b, 0)

    const getOrCreateTooltip = (chart) => {
      return this.tooltipElement(chart)
    }

    const externalTooltipHandler = (context) => {
      // Tooltip Element
      const { chart, tooltip } = context
      const tooltipEl = getOrCreateTooltip(chart)
      document.querySelector('#tooltipDataCMS').classList.remove('hidden')

      // Hide if no tooltip
      if (tooltip.opacity === 0) {
        tooltipEl.style.opacity = 0
        return
      }

      // Set Text
      if (tooltip.body) {
        const titleLines = tooltip.title || []
        const bodyLines = tooltip.body.map((b) => b.lines[0])
        const activeData = tooltip.dataPoints[0]

        titleLines.forEach((title) => {
          //you can set dynamic values here
        })

        this.CMSDashboard = {
          transaction: activeData.label,
          total: {
            value: activeData.raw,
            percent: ((activeData.raw / this.CMSData.total) * 100).toFixed(0),
          },
        }

        this.CMSTooltip.map((t) => {
          if (t.transaction == activeData.label) {
            t.data.map((c) => {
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
          let data = document.getElementById('tooltipDataCMS')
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

    const CMSConfig = {
      type: 'doughnut' as ChartType,
      data: {
        labels: CMSLabels,
        datasets: [
          {
            data: [
              this.graphList.CMS[0].count,
              this.graphList.CMS[1].count,
              this.graphList.CMS[2].count,
            ],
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
          tooltip: {
            enabled: false,
            external: externalTooltipHandler,
          },
        },
      },
    }

    if (this.CMSChart) this.CMSChart.destroy()
    this.CMSChart = new Chart(this.CMSCanvas.nativeElement, CMSConfig)
  }
  graphWalletDisplay() {
    let data = []
    const WalletLabel = this.WalletStatus
    WalletLabel.map((a) => {
      if (this.graphList.Wallet[a.code] > 0) data.push(this.graphList.Wallet[a.code])
      else data.push(0)
    })
    let WalletLabels = []
    this.WalletStatus.map((a) => WalletLabels.push(a.desc))

    this.total = data.reduce((a, b) => a + b, 0)

    const getOrCreateTooltip = (chart) => {
      return this.tooltipElement(chart)
    }

    const externalTooltipHandler = (context) => {
      // Tooltip Element
      const { chart, tooltip } = context
      const tooltipEl = getOrCreateTooltip(chart)
      document.querySelector('#tooltipDataWallet').classList.remove('hidden')

      // Hide if no tooltip
      if (tooltip.opacity === 0) {
        tooltipEl.style.opacity = 0
        return
      }

      // Set Text
      if (tooltip.body) {
        const titleLines = tooltip.title || []
        const bodyLines = tooltip.body.map((b) => b.lines[0])
        const activeData = tooltip.dataPoints[0]

        titleLines.forEach((title) => {
          //you can set dynamic values here
        })

        this.WalletDashboard = {
          transaction: activeData.label,
          total: {
            value: activeData.raw,
            percent: ((activeData.raw / this.WalletData.total) * 100).toFixed(0),
          },
        }

        this.WalletTooltip.filter((t) => {
          if (t.propertyName == activeData.label.toUpperCase()) {
            t.percent = ((parseInt(t.count) / this.WalletData.total) * 100).toFixed(0)
            t.percent = !isNaN(t.percent) ? t.percent : 0

            this.WalletTooltipData = t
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
          let data = document.getElementById('tooltipDataWallet')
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

    const WalletConfig = {
      type: 'doughnut' as ChartType,
      data: {
        labels: WalletLabels,
        datasets: [
          {
            data: this.graphList.Wallet.map((w) => w.count),
            backgroundColor: ['#543D8A', '#A182ED'],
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

    if (this.WalletChart) this.WalletChart.destroy()
    this.WalletChart = new Chart(this.WalletCanvas.nativeElement, WalletConfig)
  }
  getCMSStatus() {
    this.graphList.CMS = []
    let cms = this.config.getCMS()
    let filter = { filter: cms['code'] }

    return this.playerService.getCMSStatus(filter).subscribe(async (data: any) => {
      let cms = data.data[0]

      this.graphList.CMS = [
        {
          code: 'activeTrans',
          count: cms.activeTrans.total,
        },
        {
          code: 'cancelledTrans',
          count: cms.cancelledTrans.total,
        },
        {
          code: 'pendingTrans',
          count: cms.pendingTrans.total,
        },
      ]

      this.CMSData = {
        // properties: cms.dashboard_cmsList,
        properties: cms.activeTrans.cmsList,
        total: this.graphList.CMS.reduce((total, transaction) => {
          return total + parseInt(transaction.count)
        }, 0),
      }

      this.CMSTooltip = [
        {
          transaction: 'Active',
          data: cms.activeTrans.cmsList,
        },
        {
          transaction: 'Cancelled',
          data: cms.cancelledTrans.cmsList,
        },
        {
          transaction: 'Pending',
          data: cms.pendingTrans.cmsList,
        },
      ]

      this.graphCMSDisplay()
    })
  }
  getWalletStatus(e?) {
    this.graphList.Wallet = []
    if (e == 'MARKERTRAX') e = 'MTX'
    let filter = e != 'all' ? { filter: e } : {}

    return this.playerService.getWalletStatus(filter).subscribe(async (data: any) => {
      let wallet = data.data[0]

      this.WalletData = {
        properties: wallet.dashboard_walletList,
        total: wallet.walletTrans.total,
      }

      wallet.walletTrans.cmsList.map((w) => {
        this.graphList.Wallet.push({
          code: w.propertyName,
          count: w.count,
        })
      })

      this.WalletTooltip = wallet.walletTrans.cmsList

      this.graphWalletDisplay()
    })
  }
  getCMSAmount() {
    let cms = this.config.getCMS()
    let filter = { filter: cms['code'] }
    return this.playerService.getCMSAmount(filter).subscribe(async (data: any) => {
      let cms = data.data[0]

      this.CMSCashInData = {
        properties: cms.dashboard_cmsList,
        total: cms.cashInAmount.total ? cms.cashInAmount.total : '0',
      }

      this.CMSCashOutData = {
        properties: cms.dashboard_cmsList,
        total: cms.cashOutAmount.total ? cms.cashOutAmount.total : '0',
      }
    })
  }
  getWalletAmount() {
    let cms = this.config.getCMS()
    let filter = { filter: cms['code'] }
    return this.playerService.getWalletAmount(filter).subscribe(async (data: any) => {
      let wallet = data.data[0]

      this.WalletCashInData = {
        properties: wallet.dashboard_cmsList,
        total: wallet.cashInAmount.total ? wallet.cashInAmount.total : '0',
      }

      this.WalletCashOutData = {
        properties: wallet.dashboard_cmsList,
        total: wallet.cashOutAmount.total ? wallet.cashOutAmount.total : '0',
      }
    })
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

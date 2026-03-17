import { Component, ViewChild, AfterViewInit } from '@angular/core'
import { BaseChartDirective } from 'ng2-charts'
declare var require: any
const data: any = require('./data.json')

@Component({
  standalone: false,
  selector: 'kit-chart-10',
  templateUrl: './10.component.html',
  styleUrls: ['./10.component.scss'],
})
export class CuiChart10Component implements AfterViewInit {
  @ViewChild(BaseChartDirective) chart: BaseChartDirective
  @ViewChild('tooltip') tooltip
  @ViewChild('tooltipLabel') tooltipLabel
  @ViewChild('tooltipValue') tooltipValue
  @ViewChild('legend') legend
  chartData = data
  options: any = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: false,
        external: (context) => {
          const tooltipEl = this.tooltip.nativeElement
          tooltipEl.style.opacity = '1'
          if (context.tooltip.opacity === 0) {
            tooltipEl.style.opacity = '0'
          }
        },
        callbacks: {
          label: (tooltipItem) => {
            const value = tooltipItem.raw
            this.tooltipLabel.nativeElement.innerHTML = String(value)
            this.tooltipValue.nativeElement.innerHTML = String(tooltipItem.label)
            return String(value)
          },
        },
      },
    },
  }
  constructor() {}
  ngAfterViewInit() {
    if (this.chart?.chart) {
      const chart = this.chart.chart
      const { labels } = chart.data
      const legendMarkup = []
      const dataset = chart.data.datasets[0]
      legendMarkup.push('<div class="flex-shrink-0">')
      let legends = labels.map((label, index) => {
        const bgColors = dataset.backgroundColor as string[]
        const color = bgColors[index]
        return `<div class="d-flex align-items-center flex-nowrap mt-2 mb-2">
                  <div class="tablet mr-3" style="background-color: ${color}"></div>
                  ${label}
                  </div>`
      })
      legendMarkup.push(legends.join(''))
      legendMarkup.push('</div>')
      this.legend.nativeElement.innerHTML = legendMarkup.join('')
    }
  }
}

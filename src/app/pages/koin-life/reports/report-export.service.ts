import { Injectable } from '@angular/core'
import moment from 'moment'
import { ConfigService } from 'src/app/services/config.service'
import { ReportDate } from 'src/app/services/date.service'
import { PrintService } from 'src/app/services/print.service'
import { getReportColumns, IReportConfigs, REPORT_KEY } from './reports-config'

export interface PrintState {
  title: string
  version: string
  period: string
  docGen: string
  fields: any[]
  data: any[]
  total: number | any
  id: string
  totalArray: any[]
  dateHeader: string
  hasGrandTotal: boolean
  grandTotal: any
  cmsWithdrawalTotals: any
  cmsDepositTotals: any
  agingOverview: any[]
  agingHeader: any[]
  agingColumn: any[]
  agingCurrency: any[]
  agingSub: any[]
  accountIds: string
  accountIdsCount: string
}

export interface ExportContext {
  report: IReportConfigs
  title: string
  data: any[]
  state: { grandTotal: any; cmsWithdrawalTotals: any; cmsDepositTotals: any; total?: number }
  dateParams: { startdate: string; enddate: string }
  clientType: 'kd' | undefined
  reportTime: 'GamingDay' | 'CalendarDay'
}

@Injectable({ providedIn: 'root' })
export class ReportExportService {
  constructor(
    private config: ConfigService,
    private reportDate: ReportDate,
    private printService: PrintService,
  ) {}

  /**
   * Populate a PrintState object from an export context.
   * Call this before triggerPdf() so the <app-report> template bindings are current.
   */
  populatePrintState(printState: PrintState, ctx: ExportContext): void {
    const { start, end, now } = this.formatDateRange(ctx)

    printState.title = ctx.title
    printState.version = this.config.getProgramVersion()
    printState.data = ctx.data
    printState.grandTotal = ctx.state.grandTotal || {}
    printState.cmsWithdrawalTotals = ctx.state.cmsWithdrawalTotals || {}
    printState.cmsDepositTotals = ctx.state.cmsDepositTotals || {}
    printState.total = ctx.state.total || 0
    printState.totalArray = []
    printState.dateHeader = ''
    printState.period = start && end ? `${start} to ${end}` : start || ''
    printState.docGen = now
  }

  /** Build a full CSV string ready for download */
  buildCsvContent(ctx: ExportContext): string {
    const { report, title, data, state, clientType } = ctx
    const version = this.config.getProgramVersion()
    const columns = getReportColumns(report.key, clientType)
    const { start, end, now } = this.formatDateRange(ctx)

    const headerSection: string[] = [
      `Version Number: ${version}`,
      start && end
        ? `Date/Time Period: ${start} to ${end}`
        : start
          ? `Date/Time Period: ${start}`
          : '',
      `Document Generated: ${now}`,
      '',
      `"${title}"`,
      '',
      columns.map((col) => `"${col.header}"`).join(','),
    ]

    const keys = columns.map((col) => col.data)
    const rows = data.map((row) =>
      keys
        .map((k) => {
          const val = row[k]
          return val == null ? '' : `"${String(val).replace(/"/g, '""')}"`
        })
        .join(','),
    )

    if (state?.grandTotal && Object.keys(state.grandTotal).length > 0) {
      const totalRow = keys.map((k) => {
        const val = state.grandTotal[k]
        return val !== undefined ? `"${String(val).replace(/"/g, '""')}"` : ''
      })

      const firstValueIndex = totalRow.findIndex((v) => v !== '')
      const emptyCells = Array(Math.max(firstValueIndex - 1, 0))
        .fill('""')
        .join(',')

      if (report.key === REPORT_KEY.FAILED_TRANSACTIONS) {
        rows.push(
          '',
          [
            emptyCells,
            `"Failed Transaction Total Amount"`,
            totalRow.slice(firstValueIndex).join(','),
          ]
            .filter(Boolean)
            .join(','),
          [emptyCells, `"Failed Transaction Count"`, String(data.length)].filter(Boolean).join(','),
        )
      } else {
        rows.push(
          [emptyCells, `"Grand Total"`, totalRow.slice(firstValueIndex).join(',')]
            .filter(Boolean)
            .join(','),
        )

        if (report.key === REPORT_KEY.AUDIT_TRAIL) {
          for (const [label, totals] of [
            ['Successful CMS_Deposits', state.cmsDepositTotals],
            ['Successful CMS_Withdrawals', state.cmsWithdrawalTotals],
          ] as [string, any][]) {
            if (totals && Object.keys(totals).length > 0) {
              const totRow = keys.map((k) => {
                const val = totals[k]
                return val !== undefined ? `"${String(val).replace(/"/g, '""')}"` : ''
              })
              rows.push(
                [emptyCells, `"${label}"`, totRow.slice(firstValueIndex).join(',')]
                  .filter(Boolean)
                  .join(','),
              )
            }
          }
        }
      }
    }

    return [...headerSection, ...rows].join('\r\n')
  }

  /** Trigger a browser CSV file download */
  downloadCsv(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = filename
    link.href = url
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  /** Trigger the browser print dialog for the hidden <app-report> element */
  triggerPdf(printState: PrintState): void {
    setTimeout(() => {
      const style = document.createElement('style')
      style.innerHTML = `@media print { @page { size: landscape; margin: 0.2in 0.5in 0.5in 0.5in; } }`
      document.head.appendChild(style)
      this.printService.print({
        printSectionId: 'reportpdf',
        printTitle: `${printState.title} ${printState.version}`,
        useExistingCss: true,
      })
    }, 500)
  }

  private formatDateRange(ctx: ExportContext): { start: string; end: string; now: string } {
    const { dateParams, reportTime } = ctx
    const dateFormat = 'MMMM DD YYYY HH:mm:ss'
    const fmt = (d?: string) => (d ? moment(d).format(dateFormat) : '')
    let { start, end } = this.reportDate.cutOffDate(
      dateParams.startdate,
      dateParams.enddate,
      reportTime,
    )
    return {
      start: fmt(start),
      end: fmt(end),
      now: fmt(moment().toISOString()),
    }
  }
}

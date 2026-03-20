import { Component, input, output } from '@angular/core'
import { NgClass } from '@angular/common'
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table'
import { NzPaginationModule } from 'ng-zorro-antd/pagination'
import { IReportColumns } from '../../reports-columns'
import { IReportConfigs, IReportState, REPORT_KEY } from '../../reports-config'

export interface SortOrderChangeEvent {
  order: string | null
  key: string
}

@Component({
  standalone: true,
  selector: 'app-report-data-table',
  imports: [NgClass, NzTableModule, NzPaginationModule],
  templateUrl: './report-data-table.component.html',
  styleUrls: ['./report-data-table.component.scss'],
})
export class ReportDataTableComponent {
  /** Report configuration (columns, key, grandTotal flag) */
  report = input.required<IReportConfigs>()

  /** Shared mutable state for this report tab */
  state = input.required<IReportState>()

  /** Table interaction events */
  queryParamsChange = output<NzTableQueryParams>()
  pageIndexChange = output<number>()
  pageSizeChange = output<number>()
  sortOrderChange = output<SortOrderChangeEvent>()

  readonly REPORT_KEY = REPORT_KEY

  readonly statusClass: Record<string, string> = {
    available: 'text-success',
    redeemed: 'text-primary',
    cancelled: 'text-danger',
    expired: 'text-warning',
  }

  /**
   * Count how many leading columns to merge before the first grand-total value.
   */
  countGrandTotalCols(grandTotal: any, columns: IReportColumns[]): number {
    const firstValueIndex = columns.findIndex((col, i) => i > 0 && grandTotal[col.data])
    return firstValueIndex > 0 ? firstValueIndex : columns.length - 1
  }
}

import { Component, input, output } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { NzButtonModule } from 'ng-zorro-antd/button'
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker'
import { NzSelectModule } from 'ng-zorro-antd/select'
import { IReportConfigs, IReportState, REPORT_KEY } from '../../reports-config'

@Component({
  standalone: true,
  selector: 'app-report-search-controls',
  imports: [FormsModule, NzButtonModule, NzDatePickerModule, NzSelectModule],
  templateUrl: './report-search-controls.component.html',
})
export class ReportSearchControlsComponent {
  /** The report configuration (drives date type, key-specific filters) */
  report = input.required<IReportConfigs>()

  /** Shared mutable state object owned by the parent */
  state = input.required<IReportState>()

  /** Emitted when the user clicks "Go" */
  search = output<void>()

  /** Emitted when the user clicks "Reset" */
  reset = output<void>()

  readonly REPORT_KEY = REPORT_KEY

  disabledFutureDate = (current: Date): boolean => {
    return current && current > new Date()
  }

  get showReset(): boolean {
    const s = this.state()
    return !!(s.keyword || (s.dateRange && s.dateRange.length > 0))
  }

  // ── Explicit ngModelChange handlers (safe with signal inputs) ───────

  onStatusChange(value: string): void {
    this.state().status = value
  }

  onDateRangeChange(value: [Date, Date] | []): void {
    this.state().dateRange = value
  }

  onDateSingleChange(value: Date | null): void {
    this.state().dateSingle = value
  }
}

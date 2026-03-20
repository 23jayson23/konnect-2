import { Component, input, output } from '@angular/core'
import { CurrencyPipe } from '@angular/common'
import { RouterLink } from '@angular/router'
import { NzButtonModule } from 'ng-zorro-antd/button'
import { NzDropDownModule } from 'ng-zorro-antd/dropdown'
import { NzIconModule } from 'ng-zorro-antd/icon'
import { NzSpinModule } from 'ng-zorro-antd/spin'
import { NzTagModule } from 'ng-zorro-antd/tag'

@Component({
  standalone: true,
  selector: 'app-report-header',
  imports: [
    CurrencyPipe,
    RouterLink,
    NzButtonModule,
    NzDropDownModule,
    NzIconModule,
    NzSpinModule,
    NzTagModule,
  ],
  templateUrl: './report-header.component.html',
  styleUrls: ['./report-header.component.scss'],
})
export class ReportHeaderComponent {
  /** Report display name */
  reportName = input.required<string>()

  /** RouterLink target for the back arrow */
  backUrl = input.required<string>()

  /** Whether the report supports PDF export */
  pdfEnabled = input(false)

  /** Show loading overlay */
  downloading = input(false)

  /** Property badge values */
  propertyId = input('')
  propertyName = input('')

  /** Statistics (voucher liability) */
  showStatistics = input(false)
  statisticsSuccess = input(0)
  statisticsFailed = input(0)

  /** Export actions */
  exportCsv = output<void>()
  exportPdf = output<void>()
}

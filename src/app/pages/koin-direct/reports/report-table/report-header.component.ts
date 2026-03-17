import { Component, EventEmitter, Input, Output } from '@angular/core'
import { ConfigService } from 'src/app/services/config.service'

@Component({
  standalone: false,
  selector: 'app-report-header',
  templateUrl: './report-header.component.html',
  styleUrls: ['./report-header.component.scss'],
})
export class ReportHeaderComponent {
  @Input() title: string = ''
  @Input() backUrl: string = ''
  @Input() isExportDisabled: boolean = false
  @Input() showPdfOption: boolean = true
  @Output() exportReport = new EventEmitter<{ title: string; isPdf: boolean }>()
  property: { id: string; name: string } = { id: '', name: '' }

  constructor(private config: ConfigService) {
    const metadata = this.config.getMetadataConfig()
    // Initialize property from metadata with fallbacks
    this.property = {
      id: metadata?.property?.id || '',
      name: metadata?.property?.name || '',
    }
  }

  onCsvClick() {
    this.exportReport.emit({ title: this.title, isPdf: false })
  }

  onPdfClick() {
    this.exportReport.emit({ title: this.title, isPdf: true })
  }
}

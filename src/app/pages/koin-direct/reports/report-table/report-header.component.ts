import { Component, Input, Output, EventEmitter } from '@angular/core'
import { Router } from '@angular/router'

@Component({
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
  onCsvClick() {
    this.exportReport.emit({ title: this.title, isPdf: false })
  }

  onPdfClick() {
    this.exportReport.emit({ title: this.title, isPdf: true })
  }
}

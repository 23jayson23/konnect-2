import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { ReportsComponent } from './reports.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { ReportDate } from 'src/app/services/date.service'
import { DynamicReportTableComponent } from './dynamic-report-table/dynamic-report-table.component'
import { ReportModule } from 'src/app/documents/report/report.module'

// Standalone child components
import { ReportHeaderComponent } from './dynamic-report-table/report-header/report-header.component'
import { ReportSearchControlsComponent } from './dynamic-report-table/report-search-controls/report-search-controls.component'
import { ReportDataTableComponent } from './dynamic-report-table/report-data-table/report-data-table.component'

@NgModule({
  declarations: [ReportsComponent, DynamicReportTableComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    ReportModule,
    ReportHeaderComponent,
    ReportSearchControlsComponent,
    ReportDataTableComponent,
  ],
  providers: [ReportDate],
})
export class ReportsModule {}

import { CommonModule } from '@angular/common'
import { NgModule } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { NgxPrintModule } from 'ngx-print'
import { ReportDate } from 'src/app/services/date.service'
import { ReportTableComponent } from './report-table/report-table.component'
import { ReportHeaderComponent } from './report-table/report-header.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { KDReportsComponent } from './reports.component'
import { KdReportModule } from 'src/app/documents/kd-report/kd-report.module'

@NgModule({
  declarations: [KDReportsComponent, ReportTableComponent, ReportHeaderComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPrintModule,
    KdReportModule,
  ],
  providers: [ReportDate],
})
export class ReportsModule {}

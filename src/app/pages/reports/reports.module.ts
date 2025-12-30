import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { ReportsComponent } from 'src/app/pages/reports/reports.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { NgxPrintModule } from 'ngx-print'
import { ReportComponent } from 'src/app/documents/report/report.component'
import { ReportDate } from 'src/app/services/date.service'
import { DynamicReportTableComponent } from './dynamic-report-table/dynamic-report-table.component'
import { ReportModule } from 'src/app/documents/report/report.module'

@NgModule({
  declarations: [ReportsComponent, DynamicReportTableComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPrintModule,
    ReportModule,
  ],
  providers: [ReportDate],
})
export class ReportsModule {}

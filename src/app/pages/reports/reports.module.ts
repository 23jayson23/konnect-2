import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { ReportsComponent } from 'src/app/pages/reports/reports.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { ReportTableComponent } from './report-table/report-table.component'
import { NgxPrintModule } from 'ngx-print'
import { ReportComponent } from 'src/app/documents/report/report.component'
import { ReportDate } from 'src/app/services/date.service'
import { DynamicReportTableComponent } from './dynamic-report-table/dynamic-report-table.component'

@NgModule({
  declarations: [
    ReportsComponent,
    ReportTableComponent,
    ReportComponent,
    DynamicReportTableComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPrintModule,
  ],
  providers: [ReportDate],
})
export class ReportsModule {}

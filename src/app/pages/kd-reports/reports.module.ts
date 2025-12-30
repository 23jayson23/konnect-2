import { CommonModule } from '@angular/common'
import { NgModule } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { NgxPrintModule } from 'ngx-print'
import { ReportComponent } from 'src/app/documents/report/report.component'
import { ReportDate } from 'src/app/services/date.service'
import { ReportTableComponent } from './report-table/report-table.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { KDReportsComponent } from './reports.component'
import { ReportModule } from 'src/app/documents/report/report.module'

@NgModule({
  declarations: [KDReportsComponent, ReportTableComponent],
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

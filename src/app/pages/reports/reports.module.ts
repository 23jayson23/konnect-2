import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { ReportsComponent } from 'src/app/pages/reports/reports.component'
import { ReportsRoutingModule } from './reports-routing-module'
import { ReportTableComponent } from './report-table/report-table.component'
import { NgxPrintModule } from 'ngx-print'
import { ReportComponent } from 'src/app/documents/report/report.component'

@NgModule({
  declarations: [ReportsComponent, ReportTableComponent, ReportComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPrintModule,
  ],
})
export class ReportsModule {}

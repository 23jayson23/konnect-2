import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { DynamicReportTableComponent } from './dynamic-report-table/dynamic-report-table.component'
import { ReportsComponent } from './reports.component'

const routes: Routes = [
  {
    path: '',
    component: ReportsComponent,
    data: { title: 'Reports' },
  },
  {
    path: 'dynamic-table/:id',
    component: DynamicReportTableComponent,
    data: { title: 'Report Details' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}

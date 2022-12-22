import { ReportTableComponent } from './report-table/report-table.component'
import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { ReportsComponent } from './reports.component'

const routes: Routes = [
  {
    path: '',
    component: ReportsComponent,
    data: { title: 'Reports' },
  },
  {
    path: 'report-table/:id',
    component: ReportTableComponent,
    data: { title: 'Report Details' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}

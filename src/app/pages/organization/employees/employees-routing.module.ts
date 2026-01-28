import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { ActivityHistoryComponent } from './activity-history/activity-history.component'
import { EmployeesComponent } from './employees.component'

const routes: Routes = [
  {
    path: '',
    component: EmployeesComponent,
    data: { title: 'Users ' },
  },
  {
    path: 'view-user/activity-history/:id',
    component: ActivityHistoryComponent,
    data: { title: 'Activity History' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeesRoutingModule {}

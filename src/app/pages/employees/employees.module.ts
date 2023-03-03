import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { EmployeesComponent } from 'src/app/pages/employees/employees.component'
import { EmployeesRoutingModule } from './employees-routing.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { ActivityHistoryComponent } from './activity-history/activity-history.component'
import { NgxPrintModule } from 'ngx-print'
import { ActivityLogComponent } from 'src/app/documents/activity-log/activity-log.component'
import { GroupComponent } from 'src/app/documents/group/group.component'

@NgModule({
  declarations: [
    EmployeesComponent,
    ActivityHistoryComponent,
    ActivityLogComponent,
    GroupComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    EmployeesRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    NgxPrintModule,
  ],
})
export class EmployeesModule {}

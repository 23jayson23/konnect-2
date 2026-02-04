import { CommonModule } from '@angular/common'
import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { NgxPrintModule } from 'ngx-print'
import { ActivityLogComponent } from 'src/app/documents/activity-log/activity-log.component'
import { GroupComponent } from 'src/app/documents/group/group.component'
import { ActivityHistoryComponent } from './activity-history/activity-history.component'
import { EmployeesRoutingModule } from './employees-routing.module'
import { EmployeesComponent } from './employees.component'
import { GroupsComponent } from './groups/groups.component'
import { RolesComponent } from './roles/roles.component'
import { UsersComponent } from './users/users.component'

@NgModule({
  declarations: [
    EmployeesComponent,
    ActivityHistoryComponent,
    ActivityLogComponent,
    GroupComponent,
    UsersComponent,
    GroupsComponent,
    RolesComponent,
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

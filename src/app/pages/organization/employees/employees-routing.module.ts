import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { PermissionGuard } from 'src/app/components/cleanui/system/Guard/permission.guard'
import { PermissionRedirectGuard } from 'src/app/components/cleanui/system/Guard/permission-redirect.guard'
import { ActivityHistoryComponent } from './activity-history/activity-history.component'
import { EmployeesComponent } from './employees.component'
import { GroupsComponent } from './groups/groups.component'
import { RolesComponent } from './roles/roles.component'
import { UsersComponent } from './users/users.component'

const routes: Routes = [
  {
    path: '',
    component: EmployeesComponent,
    canActivate: [PermissionRedirectGuard],
    children: [
      {
        path: '',
        redirectTo: 'users',
        pathMatch: 'full',
      },
      {
        path: 'users',
        component: UsersComponent,
        canActivate: [PermissionGuard],
        data: { title: 'Users', permission: { module: 'organization:users', access: 'R' } },
      },
      {
        path: 'groups',
        component: GroupsComponent,
        canActivate: [PermissionGuard],
        data: { title: 'Groups', permission: { module: 'organization:groups', access: 'R' } },
      },
      {
        path: 'roles',
        component: RolesComponent,
        canActivate: [PermissionGuard],
        data: { title: 'Roles', permission: { module: 'organization:roles', access: 'R' } },
      },
    ],
  },
  {
    path: 'view-user/activity-history/:id',
    component: ActivityHistoryComponent,
    canActivate: [PermissionGuard],
    data: { title: 'Activity History', permission: { module: 'organization:users', access: 'R' } },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeesRoutingModule {}

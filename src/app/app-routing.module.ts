import { NgModule } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { RouterModule, Routes } from '@angular/router'
import { AppPreloader } from 'src/app/app-routing-loader'
import { AuthGuard } from 'src/app/components/cleanui/system/Guard/auth.guard'
import { LayoutAuthComponent } from 'src/app/layouts/Auth/auth.component'
import { LayoutsModule } from 'src/app/layouts/layouts.module'
import { LayoutMainComponent } from 'src/app/layouts/Main/main.component'
import { SharedModule } from 'src/app/shared.module'

const routes: Routes = [
  {
    path: '',
    component: LayoutMainComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'organization/dashboard',
        pathMatch: 'full',
      },
      {
        path: 'organization/dashboard',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/dashboard/dashboard.module').then(m => m.DashboardModule),
      },
      {
        path: 'organization/employees',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/employees/employees.module').then(m => m.EmployeesModule),
      },
      {
        path: 'account/edit-profile',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/profile/edit-profile/edit-profile.module').then(
            m => m.EditProfileModule,
          ),
      },
      {
        path: 'account/profile',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/profile/profile.module').then(m => m.ProfileModule),
      },
      {
        path: 'account/change-password',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/change-password/change-password.module').then(
            m => m.ChangePasswordModule,
          ),
      },
      // doesnt seem like its being used
      // {
      //   path: 'properties-management',
      //   canActivate: [AuthGuard],
      //   loadChildren: () =>
      //     import('src/app/pages/properties-management/properties-management.module').then(
      //       m => m.PropertiesManagementModule,
      //     ),
      // },
      {
        path: 'account/notifications',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/notifications/notifications.module').then(
            m => m.NotificationsModule,
          ),
      },
      {
        path: 'organization/settings',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/settings/settings.module').then(m => m.SettingsModule),
      },
      // i think this is now obsolete since we will be having a finance portal
      {
        path: 'settlement',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/settlement/settlement.module').then(m => m.SettlementModule),
      },
      {
        path: 'koin-direct/customers',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/player-management/player-management.module').then(
            m => m.PlayerManagementModule,
          ),
      },
      {
        path: 'koin-life/customers',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/player-management/player-management.module').then(
            m => m.PlayerManagementModule,
          ),
      },
      {
        path: 'koin-direct/reports',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/kd-reports/reports.module').then(m => m.ReportsModule),
      },
      {
        path: 'koin-life/reports',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/reports/reports.module').then(m => m.ReportsModule),
      },
    ],
  },
  {
    path: 'auth',
    component: LayoutAuthComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('src/app/pages/auth/auth.module').then(m => m.AuthModule),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/auth/login',
  },
]

@NgModule({
  imports: [
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forRoot(routes, {
      useHash: true,
      preloadingStrategy: AppPreloader,
      relativeLinkResolution: 'legacy',
    }),
    LayoutsModule,
  ],
  providers: [AppPreloader],
  exports: [RouterModule],
})
export class AppRoutingModule {}

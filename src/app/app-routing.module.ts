import { NgModule } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { RouterModule, Routes } from '@angular/router'
import { AppPreloader } from 'src/app/app-routing-loader'
import { AuthGuard } from 'src/app/components/cleanui/system/Guard/auth.guard'
import { PermissionGuard } from 'src/app/components/cleanui/system/Guard/permission.guard'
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
        redirectTo: 'koin-life/reports',
        pathMatch: 'full',
      },

      // ── Organization ──────────────────────────────────────────────
      {
        path: 'organization',
        children: [
          {
            path: '',
            redirectTo: 'dashboard',
            pathMatch: 'full',
          },
          {
            path: 'dashboard',
            canActivate: [AuthGuard],
            loadChildren: () =>
              import('src/app/pages/organization/dashboard/dashboard.module').then(
                (m) => m.DashboardModule,
              ),
          },
          {
            path: 'employees',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'organization:employees', access: 'R' } },
            loadChildren: () =>
              import('src/app/pages/organization/employees/employees.module').then(
                (m) => m.EmployeesModule,
              ),
          },
          {
            path: 'settings',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'organization:settings', access: 'R' } },
            loadChildren: () =>
              import('src/app/pages/organization/settings/settings.module').then(
                (m) => m.SettingsModule,
              ),
          },
          {
            path: 'tipping',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'organization:tipping', access: 'R' } },
            loadChildren: () =>
              import('src/app/pages/organization/tipping/tipping.module').then(
                (m) => m.TippingModule,
              ),
          },
        ],
      },

      // ── Account ───────────────────────────────────────────────────
      {
        path: 'account',
        canActivate: [AuthGuard],
        children: [
          {
            path: '',
            redirectTo: 'profile',
            pathMatch: 'full',
          },
          {
            path: 'edit-profile',
            loadChildren: () =>
              import('src/app/pages/account/profile/edit-profile/edit-profile.module').then(
                (m) => m.EditProfileModule,
              ),
          },
          {
            path: 'profile',
            loadChildren: () =>
              import('src/app/pages/account/profile/profile.module').then((m) => m.ProfileModule),
          },
          {
            path: 'change-password',
            loadChildren: () =>
              import('src/app/pages/account/change-password/change-password.module').then(
                (m) => m.ChangePasswordModule,
              ),
          },
          {
            path: 'notifications',
            loadChildren: () =>
              import('src/app/pages/account/notifications/notifications.module').then(
                (m) => m.NotificationsModule,
              ),
          },
        ],
      },

      // ── KOIN Life ─────────────────────────────────────────────────
      {
        path: 'koin-life',
        children: [
          {
            path: '',
            redirectTo: 'reports',
            pathMatch: 'full',
          },
          {
            path: 'customers',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'koin-life:customers', access: 'R' } },
            loadChildren: () =>
              import('src/app/shared/modules/customer-management/customer-management.module').then(
                (m) => m.CustomerManagementModule,
              ),
          },
          {
            path: 'reports',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'koin-life:report', access: 'R' } },
            loadChildren: () =>
              import('src/app/pages/koin-life/reports/reports.module').then((m) => m.ReportsModule),
          },
        ],
      },

      // ── KOIN Direct ───────────────────────────────────────────────
      {
        path: 'koin-direct',
        children: [
          {
            path: '',
            redirectTo: 'reports',
            pathMatch: 'full',
          },
          {
            path: 'customers',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'koin-direct:customers', access: 'R' } },
            loadChildren: () =>
              import('src/app/shared/modules/customer-management/customer-management.module').then(
                (m) => m.CustomerManagementModule,
              ),
          },
          {
            path: 'reports',
            canActivate: [AuthGuard, PermissionGuard],
            data: { permission: { module: 'koin-direct:report', access: 'R' } },
            loadChildren: () =>
              import('src/app/pages/koin-direct/reports/reports.module').then(
                (m) => m.ReportsModule,
              ),
          },
        ],
      },

      // ── Legacy ────────────────────────────────────────────────────
      {
        path: 'settlement',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('src/app/pages/legacy/settlement/settlement.module').then(
            (m) => m.SettlementModule,
          ),
      },
    ],
  },

  // ── Auth (unauthenticated) ──────────────────────────────────────
  {
    path: 'auth',
    component: LayoutAuthComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('src/app/pages/auth/auth.module').then((m) => m.AuthModule),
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
    }),
    LayoutsModule,
  ],
  providers: [AppPreloader],
  exports: [RouterModule],
})
export class AppRoutingModule {}

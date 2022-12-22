import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { LayoutsModule } from 'src/app/layouts/layouts.module'

// system pages
import { LoginPage } from 'src/app/pages/auth/login/login.component'
import { RegisterPage } from 'src/app/pages/auth/register/register.component'
import { LockscreenPage } from 'src/app/pages/auth/lockscreen/lockscreen.component'
import { ForgotPasswordPage } from 'src/app/pages/auth/forgot-password/forgot-password.component'
import { VerificationCodeComponent } from 'src/app/pages/auth/forgot-password/verification-code/verification-code.component'
import { SetupPasswordComponent } from 'src/app/pages/auth/forgot-password/setup-password/setup-password.component'
import { SuccessComponent } from './forgot-password/success/success.component'

import { Error500Page } from 'src/app/pages/auth/500/500.component'
import { Error404Page } from 'src/app/pages/auth/404/404.component'
import { Error403Page } from 'src/app/pages/auth/403/403.component'

const routes: Routes = [
  {
    path: 'login',
    component: LoginPage,
    data: { title: 'Login' },
  },
  {
    path: 'register',
    component: RegisterPage,
    data: { title: 'Sign Up' },
  },
  {
    path: 'locksreen',
    component: LockscreenPage,
    data: { title: 'Lockscreen' },
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordPage,
    data: { title: 'Forgot Password' },
  },
  {
    path: 'forgot-password/verification-code',
    component: VerificationCodeComponent,
    data: { title: 'Verification code' },
  },
  {
    path: 'forgot-password/setup-password',
    component: SetupPasswordComponent,
    data: { title: 'Setup Password' },
  },
  {
    path: 'forgot-password/success',
    component: SuccessComponent,
    data: { title: 'Success' },
  },
  {
    path: '401',
    component: Error403Page,
    data: { title: 'Error 401' },
  },

  {
    path: '404',
    component: Error404Page,
    data: { title: 'Error 404' },
  },
  {
    path: '500',
    component: Error500Page,
    data: { title: 'Error 500' },
  },
]

@NgModule({
  imports: [LayoutsModule, RouterModule.forChild(routes)],
  providers: [],
  exports: [RouterModule],
})
export class AuthRouterModule {}

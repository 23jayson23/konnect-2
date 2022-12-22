import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared.module'
import { AuthRouterModule } from './auth-routing.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { SystemModule } from 'src/app/components/cleanui/system/system.module'

// system pages
import { LoginPage } from './login/login.component'
import { RegisterPage } from './register/register.component'
import { LockscreenPage } from './lockscreen/lockscreen.component'
import { ForgotPasswordPage } from './forgot-password/forgot-password.component'
import { VerificationCodeComponent } from './forgot-password/verification-code/verification-code.component'
import { SetupPasswordComponent } from './forgot-password/setup-password/setup-password.component'
import { SuccessComponent } from './forgot-password/success/success.component'

import { Error500Page } from './500/500.component'
import { Error404Page } from './404/404.component'
import { Error403Page } from './403/403.component'
import { FooterComponent } from 'src/app/components/cleanui/layout/Auth/Footer/footer.component'

const COMPONENTS = [
  LoginPage,
  RegisterPage,
  LockscreenPage,
  ForgotPasswordPage,
  VerificationCodeComponent,
  SetupPasswordComponent,
  SuccessComponent,
  Error500Page,
  Error404Page,
  Error403Page,
  FooterComponent,
]

@NgModule({
  imports: [SharedModule, AuthRouterModule, FormsModule, ReactiveFormsModule, SystemModule],
  declarations: [
    LoginPage,
    RegisterPage,
    LockscreenPage,
    ForgotPasswordPage,
    VerificationCodeComponent,
    SetupPasswordComponent,
    SuccessComponent,
    Error403Page,
    Error500Page,
    Error404Page,
  ],
})
export class AuthModule {}

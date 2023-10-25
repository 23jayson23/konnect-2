import { NgModule } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { SharedModule } from 'src/app/shared.module'

import { ForgotPasswordComponent } from './Auth/forgot-password/forgot-password.component'
import { LockscreenComponent } from './Auth/lockscreen/lockscreen.component'
import { LoginComponent } from './Auth/login/login.component'
import { RegisterComponent } from './Auth/register/register.component'
import { Error404Component } from './Errors/404/404.component'
import { Error500Component } from './Errors/500/500.component'
import { Error403Component } from './Errors/403/Error403.component'
import { FooterComponent } from '../layout/Auth/Footer/footer.component'
import { ErrorMessageComponent } from 'src/app/components/cleanui/error-message/error-message.component'
import { IdleTimeoutService } from 'src/app/services/idle-timeout.service'

const COMPONENTS = [
  ForgotPasswordComponent,
  LockscreenComponent,
  LoginComponent,
  RegisterComponent,
  Error404Component,
  Error500Component,
  Error403Component,
  FooterComponent,
  ErrorMessageComponent,
]

@NgModule({
  imports: [SharedModule, FormsModule, ReactiveFormsModule],
  declarations: [...COMPONENTS],
  exports: [...COMPONENTS],
  providers: [IdleTimeoutService],
})
export class SystemModule {}

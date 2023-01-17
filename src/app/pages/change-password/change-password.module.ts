import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { ChangePasswordComponent } from 'src/app/pages/change-password/change-password.component'
import { ChangePasswordRoutingModule } from './change-password-routing.module'

import { SystemModule } from 'src/app/components/cleanui/system/system.module'

@NgModule({
  declarations: [ChangePasswordComponent],
  imports: [
    CommonModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    ChangePasswordRoutingModule,
    SystemModule,
  ],
})
export class ChangePasswordModule {}

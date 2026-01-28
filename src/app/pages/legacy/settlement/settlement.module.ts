import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SharedModule } from 'src/app/shared.module'

import { SettlementComponent } from 'src/app/pages/settlement/settlement.component'
import { SettlementRoutingModule } from './settlement-routing-module'
import { RegistrationComponent } from './registration/registration.component'

@NgModule({
  declarations: [SettlementComponent, RegistrationComponent],
  imports: [CommonModule, SharedModule, SettlementRoutingModule, FormsModule, ReactiveFormsModule],
})
export class SettlementModule {}

import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'

import { TippingRoutingModule } from './tipping-routing.module'
import { TippingComponent } from './tipping.component'
import { SharedModule } from 'src/app/shared.module'
import { FormsModule } from '@angular/forms'

@NgModule({
  declarations: [TippingComponent],
  imports: [CommonModule, SharedModule, FormsModule, TippingRoutingModule],
})
export class TippingModule {}

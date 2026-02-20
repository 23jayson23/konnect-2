import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'

import { TippingRoutingModule } from './tipping-routing.module'
import { TippingComponent } from './tipping.component'
import { SharedModule } from 'src/app/shared.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { AddNewComponent } from './modal/add-new/add-new.component'
import { EditComponent } from './modal/edit/edit.component'
import { NzModalModule } from 'ng-zorro-antd/modal'

@NgModule({
  declarations: [TippingComponent, AddNewComponent, EditComponent],
  imports: [
    CommonModule,
    SharedModule,
    FormsModule,
    TippingRoutingModule,
    ReactiveFormsModule,
    NzModalModule,
  ],
})
export class TippingModule {}

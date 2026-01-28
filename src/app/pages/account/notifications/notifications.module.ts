import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'

import { NotificationsRoutingModule } from './notifications-routing.module'
import { NotificationsComponent } from './notifications.component'
import { SharedModule } from 'src/app/shared.module'
import { ReactiveFormsModule } from '@angular/forms'
import { FormsModule } from '@angular/forms'

const COMPONENTS = [NotificationsComponent]

@NgModule({
  declarations: [NotificationsComponent],
  imports: [
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    NotificationsRoutingModule,
  ],
})
export class NotificationsModule {}

import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { ProfileRoutingModule } from './profile-routing.module'
import { ProfileComponent } from 'src/app/pages/profile/profile.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { SystemModule } from 'src/app/components/cleanui/system/system.module'

@NgModule({
  declarations: [ProfileComponent],
  imports: [
    CommonModule,
    SharedModule,
    ProfileRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SystemModule,
  ],
})
export class ProfileModule {}

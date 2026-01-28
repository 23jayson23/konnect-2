import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { EditProfileRoutingModule } from './edit-profile-routing.module'
import { EditProfileComponent } from 'src/app/pages/profile/edit-profile/edit-profile.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { SystemModule } from 'src/app/components/cleanui/system/system.module'

@NgModule({
  declarations: [EditProfileComponent],
  imports: [
    CommonModule,
    SharedModule,
    EditProfileRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SystemModule,
  ],
})
export class EditProfileModule {}

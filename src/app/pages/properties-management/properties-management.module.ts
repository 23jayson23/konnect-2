import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { PropertiesManagementRoutingModule } from './properties-management-routing.module'
import { PropertiesManagementComponent } from 'src/app/pages/properties-management/properties-management.component'

@NgModule({
  declarations: [PropertiesManagementComponent],
  imports: [CommonModule, SharedModule, PropertiesManagementRoutingModule],
})
export class PropertiesManagementModule {}

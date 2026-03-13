import { GoogleMapsModule } from '@angular/google-maps'
import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { SettingsRoutingModule } from './settings-routing.module'
import { SettingsComponent } from './settings.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { ReportDate } from 'src/app/services/date.service'

@NgModule({
  declarations: [SettingsComponent],
  imports: [
    CommonModule,
    SharedModule,
    SettingsRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    GoogleMapsModule,
  ],
  providers: [ReportDate],
})
export class SettingsModule {}

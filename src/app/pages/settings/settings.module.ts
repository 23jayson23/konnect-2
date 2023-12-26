import { AgmCoreModule } from '@agm/core'
import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SharedModule } from 'src/app/shared.module'

import { SettingsRoutingModule } from './settings-routing.module'
import { SettingsComponent } from './settings.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { AgmDrawingModule } from '@agm/drawing'
import { ReportDate } from 'src/app/services/date.service'

@NgModule({
  declarations: [SettingsComponent],
  imports: [
    CommonModule,
    SharedModule,
    SettingsRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    AgmCoreModule.forRoot({
      // please get your own API key here: https://developers.google.com/maps/documentation/javascript/get-api-key?hl=en
      apiKey: 'AIzaSyCa3C3pbW3uREaP5UW-mP8QbEZ9ZON9hOA',
      libraries: ['places', 'drawing', 'geometry'],
    }),
    AgmDrawingModule,
  ],
  providers: [ReportDate],
})
export class SettingsModule {}

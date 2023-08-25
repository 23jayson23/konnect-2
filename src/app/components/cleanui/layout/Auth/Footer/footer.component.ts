import { Component } from '@angular/core'
import { ConfigService } from 'src/app/services/config.service'

@Component({
  selector: 'cui-auth-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  metadata
  currentYear: number = new Date().getFullYear()

  version = 'KK v1.01.01(D)'
  constructor(private config: ConfigService) {
    this.metadata = this.config.getMetadataConfig()
  }
}

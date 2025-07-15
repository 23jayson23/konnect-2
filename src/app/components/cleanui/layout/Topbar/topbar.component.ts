import { ConfigService } from './../../../../services/config.service'
import { Component, OnInit } from '@angular/core'

@Component({
  selector: 'cui-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent implements OnInit {
  constructor(public config: ConfigService) {}
  env: any
  isMorongo: boolean = false

  ngOnInit() {
    this.env = this.config.getConfig().env
    this.isMorongo = this.config.getConfig().program == 'morongo'
  }
}

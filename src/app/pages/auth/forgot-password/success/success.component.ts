import { Component, OnInit } from '@angular/core'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'

@Component({
  selector: 'app-success',
  templateUrl: './success.component.html',
  styleUrls: ['../forgot-password.component.scss'],
})
export class SuccessComponent implements OnInit {
  settings = {}
  isMorongo: boolean = false

  constructor(private permission: Permission, private config: ConfigService) {}

  ngOnInit(): void {
    this.settings = this.permission.loginSettings()
    this.isMorongo = this.config.getConfig().program == 'morongo'
  }
}

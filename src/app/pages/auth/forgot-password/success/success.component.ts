import { Component, OnInit } from '@angular/core'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'

@Component({
  standalone: false,
  selector: 'app-success',
  templateUrl: './success.component.html',
  styleUrls: ['../forgot-password.component.scss'],
})
export class SuccessComponent implements OnInit {
  settings = {}

  constructor(
    private permission: Permission,
    private config: ConfigService,
  ) {}

  ngOnInit(): void {
    this.settings = this.permission.loginSettings()
  }
}

import { jwtAuthService } from 'src/app/services/jwt'
import { MiscFunctions } from 'src/app/misc/index'
import { settingsService } from './../../../../../services/settings/index'
import { Permission } from 'src/app/services/permission/index'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { select, Store } from '@ngrx/store'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import * as UserActions from 'src/app/store/user/actions'
import * as Reducers from 'src/app/store/reducers'
import { HttpClient } from '@angular/common/http'
import { NzNotificationService } from 'ng-zorro-antd'

@Component({
  selector: 'cui-system-403',
  templateUrl: './Error403.component.html',
  styleUrls: ['./Error403.component.scss'],
})
export class Error403Component implements OnInit {
  form: FormGroup
  loading: boolean = false
  settings = {}
  ip: any = ''
  verifyCode: boolean = false
  inputCode = {
    code1: '',
    code2: '',
    code3: '',
    code4: '',
    code5: '',
    code6: '',
  }
  code: any = ''

  sendRequest = {}

  constructor(
    private router: Router,
    private store: Store<any>,
    private fb: FormBuilder,
    private permission: Permission,
    private http: HttpClient,
    private setup: settingsService,
    public misc: MiscFunctions,
    private user: jwtAuthService,
    private notification: NzNotificationService,
  ) {
    this.form = fb.group({
      email: [
        '',
        [Validators.required, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')],
      ], //  Validators.minLength(4)
    })
    this.store.pipe(select(Reducers.getUser)).subscribe(state => {
      this.loading = state.loading
    })
    this.settings = this.permission.loginSettings()
  }

  ngOnInit() {
    this.settings = this.permission.loginSettings()
    this.getIPAddress()
  }
  getIPAddress() {
    this.http.get('https://api.bigdatacloud.net/data/client-ip').subscribe((res: any) => {
      return this.setup.checkValidIp(res.ipString).subscribe(
        async (data: any) => {
          this.router.navigate(['/auth/login'])
        },
        err => {
          this.ip = res.ipString
        },
      )
    })
  }
  get email() {
    return this.form.controls.email
  }
  onSubmit() {
    this.email.markAsDirty()
    this.email.updateValueAndValidity()
    if (this.email.invalid) return
    this.sendRequest = {
      username: this.email.value,
      ipaddress: this.ip,
    }
    this.submitRequest()
  }
  submitRequest() {
    return this.user.setIPAddress(this.sendRequest).subscribe(
      async (data: any) => {
        this.notification.success('Success', data.message)
        this.verifyCode = true
        this.loading = false
      },
      err => {
        this.notification.error('Error', `Invalid ${this.settings['USERNAME_LABEL']}`)
        this.loading = false
      },
    )
  }
  validateCode() {
    let params = {
      username: this.email.value,
      ipaddress: this.ip,
      code: this.code,
    }
    return this.user.validateIPAddress(params).subscribe(
      async (data: any) => {
        this.notification.success('Success', data.message)
        this.verifyCode = false
        this.loading = false
        this.router.navigate(['/auth/login'])
      },
      err => {
        this.notification.error('Error', err.error.message)
        this.loading = false
      },
    )
  }
}

import { Permission } from 'src/app/services/permission/index'
import { MiscFunctions } from 'src/app/misc/index'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { select, Store } from '@ngrx/store'
import { Component } from '@angular/core'
import { Router } from '@angular/router'
import * as UserActions from 'src/app/store/user/actions'
import * as Reducers from 'src/app/store/reducers'
import { jwtAuthService } from 'src/app/services/jwt'
import { NzNotificationService } from 'ng-zorro-antd'
import { ConfigService } from 'src/app/services/config.service'

@Component({
  selector: 'app-forgot-password-page',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordPage {
  form: FormGroup
  loading: boolean = false
  settings = {}
  error = {
    show: 'success',
    message: '',
  }
  isMorongo: boolean = false
  constructor(
    private router: Router,
    private store: Store<any>,
    private fb: FormBuilder,
    private misc: MiscFunctions,
    private permission: Permission,
    private jwtAuthService: jwtAuthService,
    private notification: NzNotificationService,
    private config: ConfigService,
  ) {
    this.form = fb.group({
      email: [
        '',
        // [Validators.required, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')],
      ], //  Validators.minLength(4)
    })
    this.store.pipe(select(Reducers.getUser)).subscribe(state => {
      this.loading = state.loading
    })
  }

  ngOnInit() {
    this.settings = this.permission.loginSettings()
    this.isMorongo = this.config.getConfig().program == 'morongo'
  }

  get email() {
    return this.form.controls.email
  }
  onSubmit() {
    this.email.markAsDirty()
    this.email.updateValueAndValidity()
    if (this.email.invalid) return
    const payload = this.email.value

    this.jwtAuthService.forgotPassword(payload).subscribe(
      async response => {
        let message = response.message
        if (message.toLowerCase().includes('password')) {
          message = message.toLowerCase().replace('password', this.settings['PASSWORD_LABEL'])
        }
        this.notification.success('Success', message)
        this.router.navigate(['/auth/login'])
        this.error = {
          show: '',
          message: '',
        }
      },
      err => {
        this.error = {
          show: 'error',
          message: `Invalid ${this.settings['USERNAME_LABEL']}`,
        }
      },
    )
    // this.store.dispatch(new UserActions.ForgotPassword(payload))
  }
}

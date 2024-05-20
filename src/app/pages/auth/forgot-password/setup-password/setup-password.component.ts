import { Permission } from 'src/app/services/permission/index'
import { NzNotificationService } from 'ng-zorro-antd'
import { MiscFunctions } from 'src/app/misc/index'
import { CustomValidators } from './custom-validators'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { Store } from '@ngrx/store'
import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import * as UserManagementActions from 'src/app/store/userManagement/actions'
import * as UserActions from 'src/app/store/user/actions'
import { LocalService } from 'src/app/services/local.service'
import { jwtAuthService } from 'src/app/services/jwt'

@Component({
  selector: 'app-setup-password',
  templateUrl: './setup-password.component.html',
  styleUrls: ['../forgot-password.component.scss'],
})
export class SetupPasswordComponent implements OnInit {
  public isShown: false
  public isShownConfirmPW: false
  user: any
  id: any
  password: any
  cpassword: any
  setupForm: FormGroup
  settings = {}
  error = {
    show: '',
    message: '',
  }
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private store: Store<any>,
    private formBuilder: FormBuilder,
    private misc: MiscFunctions,
    private notification: NzNotificationService,
    private permission: Permission,
    private localService: LocalService,
    private jwtAuthService: jwtAuthService,
  ) {}

  passwordCondition = {
    condition1: false,
    condition2: false,
    condition3: false,
    condition4: false,
    condition5: false,
    condition6: false,
  }
  passwordPassed: boolean = false

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      this.id = params['linkedid']
    })
    this.checkUrlExpired()
    this.settings = this.permission.loginSettings()
    this.user = JSON.parse(this.localService.getJsonValue('userInfo'))
  }

  handleChange() {
    let value = this.password
    let cvalue = this.cpassword
    if (this.settings['PASSWORD_MIN_CHAR'] > 0) {
      if (value.length < this.settings['PASSWORD_MIN_CHAR']) {
        this.passwordCondition.condition1 = false
      } else this.passwordCondition.condition1 = true
    } else this.passwordCondition.condition1 = true

    if (this.settings['PASSWORD_AL_CAP_LETTER'] > 0) {
      if ((value.match(/[A-Z]/g) || []).length < this.settings['PASSWORD_AL_CAP_LETTER']) {
        this.passwordCondition.condition2 = false
      } else this.passwordCondition.condition2 = true
    } else this.passwordCondition.condition2 = true

    if (this.settings['PASSWORD_AL_SML_LETTER'] > 0) {
      if ((value.match(/[a-z]/g) || []).length < this.settings['PASSWORD_AL_SML_LETTER']) {
        this.passwordCondition.condition3 = false
      } else this.passwordCondition.condition3 = true
    } else this.passwordCondition.condition3 = true

    if (this.settings['PASSWORD_AL_NUMBER'] > 0) {
      if ((value.match(/[0-9]/g) || []).length < this.settings['PASSWORD_AL_NUMBER']) {
        this.passwordCondition.condition4 = false
      } else this.passwordCondition.condition4 = true
    } else this.passwordCondition.condition4 = true

    if (this.settings['PASSWORD_AL_SPL_CHAR'] > 0) {
      if (
        (value.match(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g) || []).length <
        this.settings['PASSWORD_AL_SPL_CHAR']
      ) {
        this.passwordCondition.condition5 = false
      } else this.passwordCondition.condition5 = true
    } else this.passwordCondition.condition5 = true

    if (
      this.passwordCondition.condition1 &&
      this.passwordCondition.condition2 &&
      this.passwordCondition.condition3 &&
      this.passwordCondition.condition4 &&
      this.passwordCondition.condition5
    )
      this.passwordPassed = true
    else this.passwordPassed = false
  }

  onSubmit() {
    // this.router.navigate(['/auth/forgot-password/success'])
    if (this.password !== this.cpassword) {
      // this.notification.error('Error', `New password mismatch!`)
      this.error = {
        show: 'error',
        message: `New ${this.settings['PASSWORD_LABEL']} mismatch!`,
      }
    } else {
      // this.store.dispatch(
      //   new UserActions.SetPassword({
      //     id: this.id,
      //     oldPassword: this.user ? this.user.data.password : '',
      //     password: this.password,
      //   }),
      // )
      this.jwtAuthService
        .setPassword({
          id: this.id,
          oldPassword: this.user ? this.user.data.password : '',
          password: this.password,
        })
        .subscribe(
          async response => {
            let message = response.message
            if (message == 'Successfully Update Password.')
              message = 'Successfully Update ' + this.settings['PASSWORD_LABEL']
            this.notification.success('Success', message)
            this.localService.setJsonValue('sessionId', '')
            this.router.navigate(['/auth/forgot-password/success'])
            this.error = {
              show: '',
              message: '',
            }
          },
          err => {
            let error = err.error.message
            if (error === 'Password has been used.')
              error = `${this.settings['PASSWORD_LABEL']} has been used.`
            this.error = {
              show: 'error',
              message: error,
            }
          },
        )
    }
  }
  checkUrlExpired() {
    return this.jwtAuthService
      .checkUrlExpired({
        linkedId: this.id,
      })
      .subscribe(
        async data => {
          this.notification.success('Success', data.message)
        },
        err => {
          this.notification.warning('Invalid', err.error.message)
          this.router.navigate(['/auth/login'])
        },
      )
  }
  cancel() {
    this.localService.setJsonValue('sessionId', '')
    this.localService.setJsonValue('userInfo', '')
    this.router.navigate(['auth/login'])
  }
}

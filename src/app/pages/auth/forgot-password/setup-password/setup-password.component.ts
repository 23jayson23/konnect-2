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
import { ConfigService } from 'src/app/services/config.service'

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
  isMorongo: boolean = false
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
    private config: ConfigService,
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
    this.isMorongo = this.config.getConfig().program == 'morongo'
    this.activatedRoute.queryParams.subscribe(params => {
      this.id = params['linkedid']
      this.checkIfLinkIsValid(this.id)
    })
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
      this.notification.error('Error', `New password mismatch!`)
    } else {
      let data = {}
      if (this.id != '0') {
        data = {
          id: this.id,
          oldPassword: this.user ? this.user.data.password : '',
          password: this.password,
        }
      } else {
        data = {
          oldPassword: this.user ? this.user.data.password : '',
          password: this.password,
        }
      }
      this.store.dispatch(new UserActions.SetPassword(data))
    }
  }

  checkIfLinkIsValid(id) {
    if (id != '0') {
      this.jwtAuthService.checkUrlExpired(id).subscribe(
        async (data: any) => {},
        err => {
          this.router.navigate(['/auth/404'])
        },
      )
    }
  }

  // checkUrlExpired() {
  //   return this.jwtAuthService
  //     .checkUrlExpired({
  //       linkedId: this.id,
  //     })
  //     .subscribe(
  //       async data => {
  //         this.notification.success('Success', data.message)
  //       },
  //       err => {
  //         this.localService.setJsonValue('sessionId', '')
  //         this.localService.setJsonValue('userInfo', '')
  //         this.notification.warning('Invalid', err.error.message)
  //         this.router.navigate(['/auth/login'])
  //       },
  //     )
  // }

  cancel() {
    this.localService.setJsonValue('sessionId', '')
    this.localService.setJsonValue('userInfo', '')
    this.router.navigate(['auth/login'])
  }
}

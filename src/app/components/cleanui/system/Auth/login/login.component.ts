import { HttpClient } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import * as moment from 'moment'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { IdleTimeoutService } from 'src/app/services/idle-timeout.service'
import { jwtAuthService } from 'src/app/services/jwt'
import { LocalService } from 'src/app/services/local.service'
import { PermissionNormalizationService } from 'src/app/services/permission-normalization.service'
import { Permission } from 'src/app/services/permission/index'
import { StorageService } from 'src/app/services/storage.service'
import * as Reducers from 'src/app/store/reducers'
import * as SettingsActions from 'src/app/store/settings/actions'
import store from 'store'
import { settingsService } from './../../../../../services/settings/index'

@Component({
  selector: 'cui-system-login',
  templateUrl: './login.component.html',
  styleUrls: ['../style.component.scss'],
})
export class LoginComponent implements OnInit {
  form: FormGroup
  logo: String
  loading: boolean = false
  form_loading: boolean = true
  isShown = false
  metadata
  version = `${this.config.getProgramVersion()}${
    this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
      ? ''
      : this.config.getVersion()
  }`
  interval: any
  timeLeft: any
  isRemember: boolean = false
  settings = {
    USERNAME_LABEL: '',
    PASSWORD_LABEL: '',
    PASSWORD_MIN_CHAR: '',
    PASSWORD_MAX_CHAR: '',
    PASSWORD_AL_NUMBER: '',
    PASSWORD_AL_CAP_LETTER: '',
    PASSWORD_AL_SML_LETTER: '',
    PASSWORD_AL_SPL_CHAR: '',
    SESSION_TIMEOUT: '',
    MAX_ATTEMP: '',
    USER_LOCK_TIMEOUT: '',
    DAILY_LIMIT_PASSWORD: '',
    MULTI_SESSION: '',
    ALLOW_SELF_WHITELIST: '',
  }
  ipAddress: any
  currentYear: number = new Date().getFullYear()
  returnUrl!: string
  error = {
    show: '',
    message: '',
  }

  constructor(
    private router: Router,
    private notification: NzNotificationService,
    private fb: FormBuilder,
    private http: HttpClient,
    private store: Store<any>,
    public misc: MiscFunctions,
    private permission: Permission,
    private setup: settingsService,
    private localService: LocalService,
    private config: ConfigService,
    private jwtAuthService: jwtAuthService,
    private route: ActivatedRoute,
    private idle: IdleTimeoutService,
    private permissionNormalization: PermissionNormalizationService,
    private storageService: StorageService,
  ) {
    this.store.pipe(select(Reducers.getSettings)).subscribe((state) => {
      this.logo = state.logo
      // this.authProvider = state.authProvider
    })
    this.store.pipe(select(Reducers.getUser)).subscribe((state) => {
      this.loading = state.loading
    })
    const remember = this.localService.getJsonValue('remember')
      ? JSON.parse(this.localService.getJsonValue('remember'))
      : ''
    if (remember) {
      this.isRemember = true
      this.form = fb.group({
        email: [remember.email, [Validators.required]],
        password: [remember.password, [Validators.required]],
      })
    } else {
      this.form = fb.group({
        email: ['', [Validators.required]],
        password: ['', [Validators.required]],
      })
    }
    if (localStorage.getItem('timeout') == 'true') {
      this.notification.warning(
        'Timeout',
        `Your session has been logged out. Please log back in again.`,
      )
      localStorage.setItem('timeout', '')
    }
  }

  get email() {
    return this.form.controls.email
  }
  get password() {
    return this.form.controls.password
  }

  ngOnInit() {
    this.metadata = this.config.getMetadataConfig()
    this.localService.clearLoginCache()
    this.permission.loginSettings()
    this.settings = this.permission.settings
    this.getIPAddress()
    this.returnUrl =
      localStorage.getItem('returnUrl') ||
      this.route.snapshot.queryParams['returnUrl'] ||
      this.misc.landingPage
    this.checkIfAlreadyLoggedIn()
    this.idle.setIdle(0)
  }

  checkIfAlreadyLoggedIn() {
    if (this.localService.getJsonValue('sessionId')) {
      this.router.navigate([this.returnUrl])
    }
  }

  getIPAddress() {
    return this.http.get('https://api.bigdatacloud.net/data/client-ip').subscribe((res: any) => {
      this.ipAddress = res.ipString
      return this.setup.checkValidIp(res.ipString).subscribe(
        async (data: any) => {
          this.form_loading = false
        },
        (err) => {
          if (err.error.message == 'IP is not allowed to access') {
            this.router.navigate(['/auth/401'])
          }
        },
      )
    })
  }
  localStore(response) {
    this.localService.setJsonValue('login_time', moment(new Date()))
    this.localService.setJsonValue('userInfo', JSON.stringify(response))
    this.localService.setJsonValue('sessionId', response.data.sessionId)

    let dateTimerInterval = parseFloat(this.settings['SESSION_TIMEOUT']) * 60 * 1000
    let lastTime = new Date().getTime()
    this.localService.setJsonValue('log_time', lastTime)
    this.localService.setJsonValue('session_expiry', lastTime + dateTimerInterval)

    if (response.data.isForceChangePassword === '1') {
      this.router.navigate(['/auth/forgot-password/setup-password']) // redirect to change pw
    } else {
      this.notification.success('Logged In', ``)
      this.idle.setIdle(this.settings['SESSION_TIMEOUT'])
      this.router.navigate([this.returnUrl]) // redirect to root route on auth pages
    }
    this.error = {
      show: '',
      message: ``,
    }
    store.remove(`failed_${this.localService.getJsonValue('userEmail')}`)
  }

  submitForm(): void {
    this.email.markAsDirty()
    this.email.updateValueAndValidity()
    this.password.markAsDirty()
    this.password.updateValueAndValidity()
    let timeout = this.settings['USER_LOCK_TIMEOUT']
    let dailyReset = this.settings['DAILY_LIMIT_PASSWORD']

    if (this.email.invalid && this.password.invalid) {
      this.error = {
        show: 'error',
        message: `${this.settings['USERNAME_LABEL']} and ${this.settings['PASSWORD_LABEL']} are required. Please try again.`,
      }
      return
    } else if (this.password.invalid) {
      this.error = {
        show: 'error',
        message: `${this.settings['PASSWORD_LABEL']} is required. Please try again`,
      }
      return
    } else if (this.email.invalid) {
      this.error = {
        show: 'error',
        message: `${this.settings['USERNAME_LABEL']} is required. Please try again`,
      }
      return
    }
    const payload = {
      email: this.email.value,
      password: this.password.value,
      ipAddress: this.ipAddress,
    }

    this.jwtAuthService.login(payload.email, payload.password, payload.ipAddress).subscribe(
      async (response) => {
        // Derive the in-memory AES key from the plaintext password before
        // writing any encrypted values to localStorage.
        this.storageService.initializeKey(payload.password)

        this.localService.setJsonValue('userEmail', this.email.value)
        if (this.isRemember) {
          this.localService.setJsonValue('remember', JSON.stringify(payload))
        }

        const permissions = this.permissionNormalization.getNormalizedPermissions(
          response.data.programsPermissions,
        )
        // temp: to see issues that uses the old permissions
        delete response.data.programsPermissions

        this.localService.setJsonValue('login_time', moment(new Date()))
        this.localService.setJsonValue('userInfo', JSON.stringify(response))
        this.localService.setJsonValue('sessionId', response.data.sessionId)
        this.localService.setJsonValue('permissions', permissions)
        this.permission.rebuildFlattenedMenuAccess()

        let dateTimerInterval = parseFloat(this.settings['SESSION_TIMEOUT']) * 60 * 1000
        let lastTime = new Date().getTime()
        this.localService.setJsonValue('log_time', lastTime)
        this.localService.setJsonValue('session_expiry', lastTime + dateTimerInterval)
        if (response.data.isForceChangePassword === '1') {
          this.router.navigate(['/auth/forgot-password/setup-password'], {
            queryParams: { linkedid: '0' },
          }) // redirect to change pw
        } else {
          // console.log('dashboard na')
          if (this.settings['SESSION_TIMEOUT']) {
            this.idle.setIdle(this.settings['SESSION_TIMEOUT'])
          }
          localStorage.removeItem('returnUrl')
          this.router.navigate([this.returnUrl]) // redirect to root route on auth pages
        }
        store.remove(`failed_${this.localService.getJsonValue('userEmail')}`)
      },
      (err) => {
        const error = err.error
        if (error.data.isUserLocked == '1') {
          console.log(error.data)
          if (!error.data.remainingTime) {
            return this.localStore(error)
          }
          let remaining = Number(Math.floor(error.data.remainingTime)).toFixed(0)
          let mes = Number(remaining) > 1 ? 'minutes' : 'minute'
          this.error = {
            show: 'error',
            message:
              remaining == '0'
                ? 'You have had too many failed attempts within a short period of time. Please try again in 1 minute.'
                : `You have had too many failed attempts within a short period of time. Please try again in ${remaining} ${mes}.`,
            // message: `Something went wrong with the provided credentials, please try again.`,
          }
          // this.notification.warning(
          //   'Too Many Failed Login Attempts',
          //   `You have had too many failed login attempts within a short period of time. Please try again in
          //    ${remaining} ${mes}`,
          // )
        } else {
          this.error = {
            show: 'error',
            message: 'Something went wrong with the provided credentials, please try again.',
            // message: `You have entered an invalid ${this.settings['USERNAME_LABEL']} or ${this.settings['PASSWORD_LABEL']}. Please try again.`,
          }
          // this.notification.warning(
          //   'Auth Failed',
          //   `Please check your ${this.settings['USERNAME_LABEL']} or ${this.settings['PASSWORD_LABEL']}.`,
          // )
        }
      },
    )
  }
  setProvider(authProvider) {
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        authProvider,
      }),
    )
  }
}

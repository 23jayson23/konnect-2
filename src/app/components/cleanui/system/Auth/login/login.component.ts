import { HttpClient } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import * as moment from 'moment'
import { NzNotificationService } from 'ng-zorro-antd'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { IdleTimeoutService } from 'src/app/services/idle-timeout.service'
import { jwtAuthService } from 'src/app/services/jwt'
import { LocalService } from 'src/app/services/local.service'
import { ModuleLike, ModuleStatus, Permission } from 'src/app/services/permission/index'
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
  private readonly KOIN_LIFE_PROGRAMS = ['Koin Life', 'Koin Pay']
  private readonly KOIN_DIRECT_PROGRAMS = ['Koin Direct']
  private readonly ORG_MODULES = ['dashboard', 'user_management', 'settings']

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
  ) {
    this.store.pipe(select(Reducers.getSettings)).subscribe(state => {
      this.logo = state.logo
      // this.authProvider = state.authProvider
    })
    this.store.pipe(select(Reducers.getUser)).subscribe(state => {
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
        err => {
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

  mergeStatus(oldStatus: ModuleStatus, newStatus: ModuleStatus) {
    return oldStatus === ModuleStatus.Active
      ? ModuleStatus.Active
      : newStatus === ModuleStatus.Active
      ? ModuleStatus.Active
      : ModuleStatus.Inactive
  }

  normalizeRolePermissions(module: any): void {
    if (typeof module.rolePermissions === 'string') {
      module.rolePermissions = module.rolePermissions.split('~').filter((p: string) => p)
    }
    if (module.subModules && module.subModules.length > 0) {
      module.subModules.forEach((sub: any) => this.normalizeRolePermissions(sub))
    }
  }

  normalizeProgram(program: any): void {
    if (program.modules && program.modules.length > 0) {
      program.modules.forEach((module: any) => this.normalizeRolePermissions(module))
    }
  }

  mergeRolePermissions(oldPermissions: string | string[], newPermissions: string | string[]) {
    const permissions = new Set<string>()
    ;(typeof oldPermissions === 'string' ? oldPermissions.split('~') : oldPermissions).forEach(p =>
      permissions.add(p),
    )
    ;(typeof newPermissions === 'string' ? newPermissions.split('~') : newPermissions).forEach(p =>
      permissions.add(p),
    )
    return Array.from(permissions).filter(i => i)
  }

  mergeSubmodule(modulesA: ModuleLike[], modulesB: ModuleLike[]) {
    if (modulesA.length < modulesB.length) {
      ;[modulesA, modulesB] = [modulesB, modulesA]
    }
    const mapB = modulesB.reduce((m, item) => {
      return { ...m, [item.moduleName.toLowerCase()]: item }
    }, {} as Record<string, ModuleLike>)

    return modulesA.map(moduleA => {
      const moduleB = mapB[moduleA.moduleName.toLowerCase()]
      return moduleB ? this.mergeModule(moduleA, moduleB) : this.mergeModule({} as any, moduleA)
    })
  }

  mergeModule(oldModule: ModuleLike, newModule: ModuleLike) {
    return {
      ...oldModule,
      ...newModule,
      status: this.mergeStatus(
        oldModule.status || ModuleStatus.Inactive,
        newModule.status || ModuleStatus.Inactive,
      ),
      rolePermissions: this.mergeRolePermissions(
        oldModule.rolePermissions || '',
        newModule.rolePermissions || '',
      ),
      subModules: this.mergeSubmodule(
        oldModule.subModules || [],
        newModule.subModules || [],
      ) as ModuleLike[],
    }
  }

  private findProgramByNames(programs: any[], names: string[]): any {
    const lowerNames = names.map(n => n.toLowerCase())
    return programs.find(program => lowerNames.includes(program.programName.toLowerCase()))
  }

  private extractNonSpecificModules(modules: ModuleLike[], orgMenu: ModuleLike[]): void {
    modules.forEach(item => {
      const module = this.mergeModule({} as any, item)
      if (this.ORG_MODULES.includes(module.moduleName)) {
        const existingIndex = orgMenu.findIndex(m => m.moduleName === module.moduleName)
        if (existingIndex >= 0) {
          orgMenu[existingIndex] = this.mergeModule(orgMenu[existingIndex], module)
        } else {
          orgMenu.push(module)
        }
      }
    })
  }

  private filterProgramModules(program: any, orgMenu: ModuleLike[]): ModuleLike[] {
    if (!program?.modules) {
      return []
    }
    this.extractNonSpecificModules(program.modules, orgMenu)
    return (program.modules as ModuleLike[]).filter(
      item => !this.ORG_MODULES.includes(item.moduleName),
    )
  }

  /**
   * Normalizes and reorganizes program permissions by merging org-level menu items.
   *
   * Extracts organization-level modules (dashboard, user_management, settings) from all programs
   * and merges them into a single shared org menu. Since permissions are per-program, this ensures
   * unified access to org-level features regardless of which program granted them.
   *
   * @param programPermissions - Array of programs with their permission structures
   * @returns Array with merged org menu first, followed by program-specific modules for each program
   */
  getNormalizedPermissions(programPermissions: any[]) {
    const programs = [...programPermissions] // copy to avoid mutating original array
    programs.forEach((program: any) => this.normalizeProgram(program))

    const orgMenu: ModuleLike[] = []

    const koinLife = this.findProgramByNames(programs, this.KOIN_LIFE_PROGRAMS)
    const koinLifeModules = this.filterProgramModules(koinLife, orgMenu)

    const koinDirect = this.findProgramByNames(programs, this.KOIN_DIRECT_PROGRAMS)
    const koinDirectModules = this.filterProgramModules(koinDirect, orgMenu)

    const result = [{ modules: orgMenu }]

    if (koinLife) {
      result.push({ ...koinLife, modules: koinLifeModules })
    }
    if (koinDirect) {
      result.push({ ...koinDirect, modules: koinDirectModules })
    }

    return result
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
    this.localService.setJsonValue('userEmail', this.email.value)

    if (this.isRemember) {
      this.localService.setJsonValue('remember', JSON.stringify(payload))
    } else {
      this.localService.clearToken()
    }

    this.jwtAuthService.login(payload.email, payload.password, payload.ipAddress).subscribe(
      async response => {
        const permissions = this.getNormalizedPermissions(response.data.programsPermissions)
        // temp: to see issues that uses the old permissions
        delete response.data.programsPermissions

        this.localService.setJsonValue('login_time', moment(new Date()))
        this.localService.setJsonValue('userInfo', JSON.stringify(response))
        this.localService.setJsonValue('sessionId', response.data.sessionId)
        this.localService.setJsonValue('permissions', permissions)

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
      err => {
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

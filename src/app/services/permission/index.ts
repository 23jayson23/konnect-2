import { Injectable, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import IdleTimer from 'src/app/services/IdleTimer'
import { ConfigService } from '../config.service'
import { ReportDate } from '../date.service'
import { LocalService } from '../local.service'
import { settingsService } from '../settings'
import { jwtAuthService } from './../jwt/index'
import { MenuService } from './../menu/index'

const PERMISSION_DELIMITER = '~'
const emptyPermission = () => []

enum ModuleStatus {
  Active = 'A',
  Inactive = 'I',
}

type ModuleLike = {
  moduleName: string
  rolePermissions: string
  status: ModuleStatus
  subModules: ModuleLike[]
}

/**
 * Module key type that supports single or multiple module names separated by '|'
 * @example 'system_alteration_report'
 * @example 'system_alteration_report|sa'
 */
type ModuleKey = string

/**
 * Access permission key
 * R - Read, E - Edit, A - Add, D - Delete, P - Print
 */
type AccessKey = 'R' | 'E' | 'A' | 'D' | 'P'

@Injectable()
export class Permission implements OnInit {
  public userProfilePicture: any

  public MenuAccess = {}
  public allAccess = {}
  menuData: any[]
  session: any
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
  timer: any
  constructor(
    private router: Router,
    private config: ConfigService,
    private menuService: MenuService,
    private jwtAuthService: jwtAuthService,
    private localService: LocalService,
    private settingService: settingsService,
    public reportDate: ReportDate,
  ) {
    this.getMenuAccess()
    this.loginSettings()
  }

  ngOnInit(): void {
    this.loginSettings()
    setTimeout(() => {
      if (this.settings) {
        this.idleTimeOut(this.settings['SESSION_TIMEOUT'])
      }
    }, 1000)
  }

  flattenModulePermission(allPermissions: Record<string, string[]>, modules: ModuleLike[]) {
    modules.forEach(module => {
      if (module.status == ModuleStatus.Active) {
        allPermissions[module.moduleName] = module.rolePermissions
          ? module.rolePermissions.split(PERMISSION_DELIMITER)
          : emptyPermission()
        if (module.subModules && Array.isArray(module.subModules) && module.subModules.length) {
          this.flattenModulePermission(allPermissions, module.subModules)
        }
      }
    })
  }

  getMenuAccess() {
    if (this.localService.getJsonValue('userInfo')) {
      this.session = JSON.parse(this.localService.getJsonValue('userInfo'))
    }
    this.menuService.getMenuData().subscribe(menuData => {
      this.menuData = menuData
    })
    this.allAccess = {}
    this.menuData.forEach(access => {
      if (this.session && this.session.data.programsPermissions) {
        this.flattenModulePermission(
          this.allAccess,
          this.session.data.programsPermissions[0].modules.filter(
            (module: ModuleLike) => module.moduleName == access.key,
          ),
        )
      }
    })
  }

  hasAccessTo(module: ModuleKey, access: AccessKey) {
    // TODO: need to be removed, this is being used in the template so it rerenders everytime
    this.getMenuAccess()

    // Support multiple module names separated by '|'
    if (typeof module === 'string' && module.includes('|')) {
      const modules = module.split('|').map(m => m.trim())
      return modules.some(
        m => typeof this.allAccess[m] != 'undefined' && this.allAccess[m].indexOf(access) >= 0,
      )
    }

    return (
      typeof this.allAccess[module] != 'undefined' && this.allAccess[module].indexOf(access) >= 0
    )
  }

  loginSettings() {
    if (!this.config.getConfig()) return {}

    const cachedLoginType = this.localService.getJsonValue('login_type')
    const cachedSettings = this.localService.getJsonValue('settings')

    const applySettings = (settings: any) => {
      Object.entries(settings).forEach(([key, value]) => {
        this.settings[key] = value
      })
    }

    const buildSettings = (data: any[], loginType: string) => {
      const filtered = data.filter(
        d => d.lS_LOGIN_TYPE === loginType || d.lS_CODE === 'ALLOW_SELF_WHITELIST',
      )
      return filtered.reduce((acc, d) => {
        acc[d.lS_CODE] = d.lS_VALUE
        return acc
      }, {} as Record<string, any>)
    }

    const loadAuthSettings = (loginType: string) => {
      this.settingService.getAuthSettings().subscribe({
        next: d => {
          const newSettings = buildSettings(d.data, loginType)
          this.localService.setJsonValue('settings', JSON.stringify(newSettings))
          applySettings(newSettings)
        },
        error: () => {
          console.warn('Cannot get login settings')
        },
      })
    }

    if (cachedLoginType) {
      if (cachedSettings) {
        applySettings(JSON.parse(cachedSettings))
      } else {
        loadAuthSettings(cachedLoginType)
      }
      return this.settings
    }

    this.settingService.getLoginType().subscribe({
      next: state => {
        const data = state?.data
        if (!Array.isArray(data)) return

        const loginTypeItem = data.find(d => d.pas_code === 'LOGIN')
        const loginType = loginTypeItem?.pas_value || ''
        if (loginType) this.localService.setJsonValue('login_type', loginType)

        const getValue = (code: string, fallback: string) => {
          const val = data.find(d => d.pas_code === code)?.pas_value
          return val && val !== '00:00:00' && val !== 'Invalid date' ? val : fallback
        }

        const cutoff = {
          TimeStart: getValue('CUT_OFF_START', '00:00:00'),
          TimeEnd: getValue('CUT_OFF_END', '00:00:00'),
          WeekTimeStart: getValue('CUT_OFF_WEEK_TIME_START', '00:00:00'),
          WeekTimeEnd: getValue('CUT_OFF_WEEK_TIME_END', '00:00:00'),
          WeekDayStart: getValue('CUT_OFF_WEEK_DAY_START', ''),
          WeekDayEnd: getValue('CUT_OFF_WEEK_DAY_END', ''),
        }

        this.reportDate.setTime({
          cutOffStartTime: cutoff.TimeStart,
          cutOffEndTime: cutoff.TimeEnd,
        })

        if (cachedSettings) {
          applySettings(JSON.parse(cachedSettings))
        } else {
          loadAuthSettings(loginType)
        }
      },
      error: () => {
        console.warn('Cannot get login type')
      },
    })

    return this.settings
  }

  idleTimeOut(time) {
    if (this.localService.getJsonValue('sessionId')) {
      this.timer = new IdleTimer({
        timeout: time, //expired after 5 mins
        onTimeout: () => {
          this.jwtAuthService.logout()
          this.localService.setJsonValue('sessionId', '')
          this.router.navigate(['auth/login'])
        },
      })
    }
  }
}

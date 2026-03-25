import { Injectable, OnInit } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import IdleTimer from 'src/app/services/IdleTimer'
import { ConfigService } from '../config.service'
import { ReportDate } from '../date.service'
import { LocalService } from '../local.service'
import { settingsService } from '../settings'
import { jwtAuthService } from './../jwt/index'
import { MenuService } from './../menu/index'

const PERMISSION_DELIMITER = '~'
const emptyPermission = () => []

export enum ModuleStatus {
  Active = 'A',
  Inactive = 'I',
}

export type ModuleLike = {
  moduleDescription: string
  moduleName: string
  rolePermissions: string
  status: ModuleStatus
  subModules: ModuleLike[]
  moduleId: string
}

/**
 * Module key type that supports single or multiple module names separated by '|'
 * @example 'system_alteration_report'
 * @example 'system_alteration_report|sa'
 */
type ModuleKey = string

/**
 * Access permission key
 * R - Read, E - Edit, A - Add, D - Delete, P - Process
 */
export type AccessKey = 'R' | 'E' | 'A' | 'D' | 'P'

/**
 * Flattened menu access entry with category information
 */
type FlattenedMenuAccessEntry = {
  permissions: AccessKey[]
  category: string
}

/**
 * Flattened menu access structure mapping module names to their access info
 */
type FlattenedMenuAccessMap = Record<string, FlattenedMenuAccessEntry>

/**
 * Normalized permission item with rolePermissions already split into an array
 * This represents the structure after normalizeRolePermissions() in login.component.ts
 */
export type NormalizedModule = {
  moduleDescription: string
  moduleName: string
  rolePermissions: AccessKey[]
  status: ModuleStatus
  subModules: NormalizedModule[]
  moduleId: string
}

@Injectable()
export class Permission implements OnInit {
  public userProfilePicture: any

  public MenuAccess = {}
  public allAccess = {}
  public flattenedMenuAccess: FlattenedMenuAccessMap = {} // Cache for flattened menu permissions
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
    private activatedRoute: ActivatedRoute,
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
    modules.forEach((module) => {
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
    this.menuService.getMenuData().subscribe((menuData) => {
      this.menuData = menuData
    })
    this.allAccess = {}
    this.menuData.forEach((access) => {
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
      const modules = module.split('|').map((m) => m.trim())
      return modules.some(
        (m) => typeof this.allAccess[m] != 'undefined' && this.allAccess[m].indexOf(access) >= 0,
      )
    }
    return true
    return (
      typeof this.allAccess[module] != 'undefined' && this.allAccess[module].indexOf(access) >= 0
    )
  }

  private buildFlattenedMenuAccess(): void {
    const permissions = this.localService.getJsonValue('permissions')
    if (!permissions) {
      this.flattenedMenuAccess = {}
      return
    }

    this.flattenedMenuAccess = {}

    const flattenModule = (module: NormalizedModule, category: string) => {
      if (module.status === ModuleStatus.Active) {
        // Use composite key: category:moduleName to avoid conflicts across categories
        const compositeKey = `${category}:${module.moduleName}`
        this.flattenedMenuAccess[compositeKey] = {
          permissions: module.rolePermissions || emptyPermission(),
          category,
        }

        if (module.subModules && Array.isArray(module.subModules)) {
          module.subModules.forEach((sub) => flattenModule(sub, category))
        }
      }
    }

    permissions.forEach((program: any) => {
      if (program.modules && Array.isArray(program.modules)) {
        const category = this.getCategoryForProgram(program.programName)
        program.modules.forEach((module: NormalizedModule) => flattenModule(module, category))
      }
    })
  }

  private getCategoryForProgram(programName: string): string {
    if (!programName || programName.trim() === '') {
      return 'organization'
    }
    const categoryMap: Record<string, string> = {
      'Koin Direct': 'koin-direct',
      'Koin Pay': 'koin-life',
      'Koin Life': 'koin-life',
    }
    return categoryMap[programName] || 'organization'
  }

  private inferCategoryFromUrl(): string {
    const url = this.router.url
    const urlSegments = url.split('/')

    // Extract the first segment after the hash (if present)
    const segment = urlSegments.find(
      (s) => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }

  rebuildFlattenedMenuAccess(): void {
    this.flattenedMenuAccess = {}
    this.buildFlattenedMenuAccess()
  }

  hasMenuCategoryAccess(categoryKey: string): boolean {
    // Build/rebuild cache if empty
    if (Object.keys(this.flattenedMenuAccess).length === 0) {
      this.buildFlattenedMenuAccess()
    }

    if (Object.keys(this.flattenedMenuAccess).length === 0) return false

    // Check if any module belongs to this category
    return Object.values(this.flattenedMenuAccess).some((entry) => entry.category === categoryKey)
  }

  hasAccessToMenu(module: ModuleKey, access: AccessKey, category?: string): boolean {
    // Build/rebuild cache if empty
    if (Object.keys(this.flattenedMenuAccess).length === 0) {
      this.buildFlattenedMenuAccess()
    }

    // Support multiple module names separated by '|'
    if (typeof module === 'string' && module.includes('|')) {
      const modules = module.split('|').map((m) => m.trim())
      return modules.some((m) => this.hasAccessToMenu(m, access, category))
    }

    // If module already contains category prefix (format: 'category:module'), use it as-is
    // Otherwise, infer category from URL or use provided category
    let key: string
    if (module.includes(':')) {
      key = module
    } else {
      const resolvedCategory = category || this.inferCategoryFromUrl()
      key = `${resolvedCategory}:${module}`
    }

    let entry = this.flattenedMenuAccess[key]
    if (entry && entry.permissions.indexOf(access) >= 0) {
      return true
    }

    // Check alternate keys (e.g., players <-> customers)
    const alternateKey = this.getAlternateKeyForPermission(key)
    if (alternateKey) {
      entry = this.flattenedMenuAccess[alternateKey]
      if (entry && entry.permissions.indexOf(access) >= 0) {
        return true
      }
    }

    // Koin Life and Koin Direct each expose a Customers area; the API may attach `customers` /
    // `players` to only one program after normalization. If the composite key for one program is
    // missing, allow the other program's customers/players permission to satisfy the check so both
    // menu entries stay aligned when the role effectively grants customer access.
    if (key === 'koin-direct:customers' || key === 'koin-direct:players') {
      for (const lifeKey of ['koin-life:customers', 'koin-life:players']) {
        const lifeEntry = this.flattenedMenuAccess[lifeKey]
        if (lifeEntry && lifeEntry.permissions.indexOf(access) >= 0) {
          return true
        } else {
          return false
        }
      }
    }
    if (key === 'koin-life:customers' || key === 'koin-life:players') {
      for (const directKey of ['koin-direct:customers', 'koin-direct:players']) {
        const directEntry = this.flattenedMenuAccess[directKey]
        if (directEntry && directEntry.permissions.indexOf(access) >= 0) {
          return true
        }
      }
    }

    // For organization-level modules, search across all categories if not found in specific category
    if (module.includes(':')) {
      const moduleName = module.split(':')[1]
      const orgModules = ['user_management', 'employees', 'dashboard', 'settings']
      if (orgModules.includes(moduleName)) {
        // Search for this module in any category
        for (const [flatKey, flatEntry] of Object.entries(this.flattenedMenuAccess)) {
          if (flatKey.endsWith(`:${moduleName}`) && flatEntry.permissions.indexOf(access) >= 0) {
            return true
          }
        }
      }
    }

    return false
  }

  private getAlternateKeyForPermission(key: string): string | null {
    if (key === 'organization:employees') {
      return 'organization:user_management'
    }
    if (key === 'organization:user_management') {
      return 'organization:employees'
    }
    if (key === 'koin-life:customers') {
      return 'koin-life:players'
    }
    if (key === 'koin-life:players') {
      return 'koin-life:customers'
    }
    if (key === 'koin-direct:customers') {
      return 'koin-direct:players'
    }
    if (key === 'koin-direct:players') {
      return 'koin-direct:customers'
    }
    return null
  }

  hasAccessibleReportChildren(reportModule: ModuleKey): boolean {
    // For report menu items, check if there are any accessible children
    // Conservative approach: deny access unless explicitly granted
    if (Object.keys(this.flattenedMenuAccess).length === 0) {
      this.buildFlattenedMenuAccess()
    }

    const permissions = this.localService.getJsonValue('permissions')
    if (!permissions) {
      return false
    }

    // Helper to check if module has accessible children with R permission
    const hasAccessibleChildren = (module: NormalizedModule): boolean => {
      if (!module.subModules || !Array.isArray(module.subModules)) {
        return false
      }

      return module.subModules.some((sub) => {
        if (sub.status !== ModuleStatus.Active) {
          return false
        }

        const hasRPermission = sub.rolePermissions && sub.rolePermissions.includes('R')
        const hasActiveChildren = hasAccessibleChildren(sub)

        return hasRPermission || hasActiveChildren
      })
    }

    // Get the composite key format for the report module
    let key: string
    if (reportModule.includes(':')) {
      key = reportModule
    } else {
      const category = this.inferCategoryFromUrl()
      key = `${category}:${reportModule}`
    }

    // Find the corresponding module in permissions to check its children
    for (const program of permissions) {
      if (program.modules && Array.isArray(program.modules)) {
        for (const module of program.modules) {
          const compositeKey = `${this.getCategoryForProgram(program.programName)}:${
            module.moduleName
          }`
          if (compositeKey === key || compositeKey === this.getAlternateKeyForPermission(key)) {
            return hasAccessibleChildren(module)
          }
        }
      }
    }

    return false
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
        (d) => d.lS_LOGIN_TYPE === loginType || d.lS_CODE === 'ALLOW_SELF_WHITELIST',
      )
      return filtered.reduce(
        (acc, d) => {
          acc[d.lS_CODE] = d.lS_VALUE
          return acc
        },
        {} as Record<string, any>,
      )
    }

    const loadAuthSettings = (loginType: string) => {
      this.settingService.getAuthSettings().subscribe({
        next: (d) => {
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
      next: (state) => {
        const data = state?.data
        if (!Array.isArray(data)) return

        const loginTypeItem = data.find((d) => d.pas_code === 'LOGIN')
        const loginType = loginTypeItem?.pas_value || ''
        if (loginType) this.localService.setJsonValue('login_type', loginType)

        const getValue = (code: string, fallback: string) => {
          const val = data.find((d) => d.pas_code === code)?.pas_value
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

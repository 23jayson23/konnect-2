import { Injectable } from '@angular/core'
import { ModuleLike, ModuleStatus } from './permission/index'

@Injectable({
  providedIn: 'root',
})
export class PermissionNormalizationService {
  private readonly KOIN_LIFE = 'koin life'
  private readonly KOIN_PAY = 'koin pay'
  private readonly KOIN_DIRECT = 'koin direct'
  private readonly KOIN_LIFE_PROGRAMS = ['Koin Life', 'Koin Pay']
  private readonly KOIN_DIRECT_PROGRAMS = ['Koin Direct']
  private readonly ORG_MODULES = [
    'dashboard',
    'user_management',
    'employees',
    'settings',
    'tipping',
  ]

  mergeStatus(oldStatus: ModuleStatus, newStatus: ModuleStatus): ModuleStatus {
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

  private mergeRolePermissionsArray(
    oldPermissions: string | string[],
    newPermissions: string | string[],
  ): string[] {
    const permissions = new Set<string>()
    ;(typeof oldPermissions === 'string' ? oldPermissions.split('~') : oldPermissions).forEach(
      (p) => permissions.add(p),
    )
    ;(typeof newPermissions === 'string' ? newPermissions.split('~') : newPermissions).forEach(
      (p) => permissions.add(p),
    )
    return Array.from(permissions).filter((i) => i)
  }

  mergeSubmodule(modulesA: ModuleLike[], modulesB: ModuleLike[]): ModuleLike[] {
    if (modulesA.length < modulesB.length) {
      ;[modulesA, modulesB] = [modulesB, modulesA]
    }
    const mapB = modulesB.reduce(
      (m, item) => {
        return { ...m, [item.moduleName.toLowerCase()]: item }
      },
      {} as Record<string, ModuleLike>,
    )

    return modulesA.map((moduleA) => {
      const moduleB = mapB[moduleA.moduleName.toLowerCase()]
      return moduleB ? this.mergeModule(moduleA, moduleB) : this.mergeModule({} as any, moduleA)
    })
  }

  mergeModule(oldModule: ModuleLike, newModule: ModuleLike): ModuleLike {
    return {
      ...oldModule,
      ...newModule,
      status: this.mergeStatus(
        oldModule.status || ModuleStatus.Inactive,
        newModule.status || ModuleStatus.Inactive,
      ),
      rolePermissions: this.mergeRolePermissionsArray(
        oldModule.rolePermissions || '',
        newModule.rolePermissions || '',
      ).join('~'),
      subModules: this.mergeSubmodule(
        oldModule.subModules || [],
        newModule.subModules || [],
      ) as ModuleLike[],
    }
  }

  private findProgramByNames(programs: any[], names: string[]): any {
    const lowerNames = names.map((n) => n.toLowerCase())
    return programs.find((program) => lowerNames.includes(program.programName.toLowerCase()))
  }

  private extractNonSpecificModules(modules: ModuleLike[]): ModuleLike[] {
    return modules
      .filter((item) => this.ORG_MODULES.includes(item.moduleName))
      .map((item) => this.mergeModule({} as any, item))
  }

  private filterProgramModules(program: any): ModuleLike[] {
    if (!program?.modules) {
      return []
    }
    return (program.modules as ModuleLike[]).filter(
      (item) => !this.ORG_MODULES.includes(item.moduleName),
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
  getNormalizedPermissions(programPermissions: any[]): any[] {
    const programs = [...programPermissions] // copy to avoid mutating original array
    programs.forEach((program: any) => this.normalizeProgram(program))

    const koinLife = this.findProgramByNames(programs, this.KOIN_LIFE_PROGRAMS)
    const koinLifeOrgModules = koinLife ? this.extractNonSpecificModules(koinLife.modules) : []
    const koinLifeModules = this.filterProgramModules(koinLife)

    const koinDirect = this.findProgramByNames(programs, this.KOIN_DIRECT_PROGRAMS)
    const koinDirectOrgModules = koinDirect
      ? this.extractNonSpecificModules(koinDirect.modules)
      : []
    const koinDirectModules = this.filterProgramModules(koinDirect)

    const orgMenu = this.mergeSubmodule(
      this.mergeSubmodule(koinLifeOrgModules, koinDirectOrgModules),
      [],
    )

    const result = [{ modules: orgMenu }]

    if (koinLife) {
      result.push({ ...koinLife, modules: koinLifeModules })
    }
    if (koinDirect) {
      result.push({ ...koinDirect, modules: koinDirectModules })
    }

    return result
  }

  /**
   * Groups modules by program (organization, koin-life, koin-direct)
   * @param moduleList - List of modules to group
   * @returns Object with modules grouped by program
   */
  groupModulesByProgram(moduleList: any[]): {
    organization: any[]
    'koin-life': any[]
    'koin-direct': any[]
  } {
    const groupedModules = {
      organization: [],
      'koin-life': [],
      'koin-direct': [],
    }

    moduleList.forEach((module) => {
      const moduleName = module.moduleName ? module.moduleName.toLowerCase() : ''
      const programName = module.programName ? module.programName.toLowerCase().trim() : ''
      const IS_KOIN_LIFE =
        programName.includes(this.KOIN_LIFE) || programName.includes(this.KOIN_PAY)
      const IS_KOIN_DIRECT =
        programName.includes(this.KOIN_DIRECT) || programName.includes('direct')

      // Organization: User/employee modules and settings
      if (this.ORG_MODULES.includes(moduleName)) {
        groupedModules['organization'].push(module)
      } else if (IS_KOIN_LIFE) {
        groupedModules['koin-life'].push(module)
      } else if (IS_KOIN_DIRECT) {
        groupedModules['koin-direct'].push(module)
      }
    })

    return groupedModules
  }
}

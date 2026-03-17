import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { select, Store } from '@ngrx/store'
import * as moment from 'moment'
import { NzModalService } from 'ng-zorro-antd/modal'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'
import { PrintService } from 'src/app/services/print.service'
import { PermissionNormalizationService } from 'src/app/services/permission-normalization.service'
import * as Reducers from 'src/app/store/reducers'
import * as UserManagementActions from 'src/app/store/userManagement/actions'

interface RoleDataItem {
  rolesId: string
  rolesName: string
  rolesDesc: string
  rolesGroupId: string
  groupName: string
  createdDate: string
  updatedDate: string
}

interface ModulePermissions {
  [key: string]: {
    R?: boolean
    E?: boolean
    A?: boolean
    D?: boolean
    P?: boolean
  }
}

@Component({
  standalone: false,
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss'],
})
export class RolesComponent implements OnInit {
  @Input() roleList: any[] = []
  @Input() groupList: any[] = []
  @Input() moduleList: any[] = []
  @Input() filteredRoleList: any[] = []
  @Input() pageIndex: number = 1
  @Input() pageSize: number = 10
  @Input() pageTotal: number = 0
  @Input() groupedModules: any = { organization: [], 'koin-life': [], 'koin-direct': [] }
  @Output() roleListUpdated = new EventEmitter<void>()
  @Output() pageIndexChanged = new EventEmitter<number>()
  @Output() pageSizeChanged = new EventEmitter<number>()

  isListRole = true
  isFormRole = false
  roleFilter: string = ''
  filterBy: any[] = []
  defFilterBy: any[] = []
  loading = false
  downloading = false
  hasPdf = true
  dateRange: any = []
  selected_day: any = ''
  keyword: any = ''
  metadata: any

  // Export properties
  sortField: any
  sortOrder: any
  filteredTable: any = []
  loadingJson: boolean = false
  JsonFields: any = []
  JsonTable: any
  JsonData: any
  report_title: any = ''
  report_fields: any = []
  report_data: any = []
  report_total: any = []

  today = new Date()
  version: any
  dateHeader: any = ''
  doc_gen = ''
  period = ''
  formattedDate: any

  options: any
  search: Boolean = false

  modules = {}
  addRoleForm: any = {
    RoleId: '',
    RoleName: '',
    RoleDescription: '',
    GroupId: '',
    ModulePermission: '', // formatted as `moduleId|R~E~A~D~P` joined by *
  }

  // allowedPermissions: any[] = []
  isRoleModified = false
  isCheckingButton = false
  modifiedCheck = false
  isRoleModifiedButton = false
  previousValue: any = {}
  permissionForm: ModulePermissions = {}

  listOfColumnRole = [
    {
      title: 'Role Name',
      sortOrder: null,
      dataIndex: 'rolesName',
      width: '120px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.rolesName.localeCompare(b.rolesName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Role Description',
      sortOrder: null,
      dataIndex: 'rolesDesc',
      width: '150px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.rolesDesc.localeCompare(b.rolesDesc),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Group Name',
      sortOrder: null,
      dataIndex: 'groupName',
      width: '120px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.groupName.localeCompare(b.groupName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Date Created',
      dataIndex: 'createdDate',
      sortOrder: null,
      width: '150px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.createdDate.localeCompare(b.createdDate),
      sortDirections: ['ascend', 'descend', null],
    },
  ]

  isCheking = false
  modiefiedCheck = false

  constructor(
    private modal: NzModalService,
    private store: Store<any>,
    public permission: Permission,
    private notification: NzNotificationService,
    private config: ConfigService,
    public misc: MiscFunctions,
    private permissionNormalization: PermissionNormalizationService,
    private printService: PrintService,
  ) {
    this.metadata = this.config.getMetadataConfig()
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' ? '' : this.config.getVersion()
    }`
  }

  ngOnInit(): void {
    if (!this.permission.hasAccessToMenu('groups', 'R')) {
      this.listOfColumnRole = this.listOfColumnRole.filter((x) => x.title !== 'Group Name')
    }
    this.getRoleList()
    this.getModuleList()
    this.store.pipe(select(Reducers.getGroupList)).subscribe((state) => {
      this.groupList = state.GroupList
    })
  }

  filterRole() {
    const Fuse = require('fuse.js').default
    const options = {
      tokenize: true,
      fieldNormWeight: 0,
      threshold: 0.0,
      location: 0,
      distance: 300,
      maxPatternLength: 32,
      minMatchCharLength: 1,
      ignoreLocation: true,
      keys:
        this.filterBy.length > 0
          ? this.filterBy
          : ['rolesDesc', 'rolesName', 'groupName', 'createdDate'],
    }
    const lists = this.roleList
    const fuse = new Fuse(lists, options)
    const filtered = this.roleFilter ? fuse.search(this.roleFilter).map((item) => item.item) : lists
    const startIndex = (this.pageIndex - 1) * this.pageSize
    const endIndex = startIndex + this.pageSize
    this.filteredRoleList = filtered.slice(startIndex, endIndex)
  }

  addRole(roleData?): void {
    this.isRoleModified = false
    this.modifiedCheck = false
    // this.allowedPermissions = []
    this.modules = {}
    this.permissionForm = {}
    this.initializePermissionForm()

    if (roleData) {
      this.addRoleForm.RoleId = roleData.rolesId
      this.addRoleForm.RoleName = roleData.rolesName
      this.addRoleForm.RoleDescription = roleData.rolesDesc
      this.addRoleForm.GroupId = roleData.rolesGroupId

      const processModule = (module: any) => {
        const permissionData = roleData.modulePermissions.find(
          (p) => p.moduleId === module.moduleId,
        )

        if (permissionData) {
          if (!this.permissionForm[module.moduleId]) {
            this.permissionForm[module.moduleId] = {}
          }

          let a = permissionData.rolePermissions.split('*')
          a.map((perm) => {
            if (perm.includes('~')) {
              let b = perm.split('~')
              b.map((type) => {
                if (module.moduleAllowedPermission.includes(type)) {
                  this.permissionForm[module.moduleId][type] = true
                  // this.allowedPermissions.push({
                  //   module: permissionData.moduleId,
                  //   perms: '|' + type,
                  // })
                }
              })
            } else {
              if (module.moduleAllowedPermission.includes(perm)) {
                this.permissionForm[module.moduleId][perm] = true
                // this.allowedPermissions.push({
                //   module: permissionData.moduleId,
                //   perms: '|' + perm,
                // })
              }
            }
          })
        }

        if (module.subModules && module.subModules.length > 0) {
          module.subModules.forEach(processModule)
        }
      }

      this.moduleList.forEach(processModule)
    }

    if (this.permission.hasAccessToMenu('groups', 'R')) {
      this.store.dispatch(new UserManagementActions.GroupList())
    }
    this.getModuleList()
    this.isListRole = false
    this.isFormRole = true
    this.getPreviousValue(roleData)
  }

  addRoleCancel(): void {
    this.addRoleForm = {}
    this.isCheckingButton = false
    this.modifiedCheck = false
    this.isRoleModifiedButton = false
    this.isListRole = true
    this.isFormRole = false
  }

  getPreviousValue(data) {
    this.previousValue = data
  }

  initializePermissionForm(): void {
    this.permissionForm = {}
    const initModules = (modules: any[]) => {
      modules.forEach((module) => {
        if (module.status === 'A') {
          this.permissionForm[module.moduleId] = {
            R: false,
            E: false,
            A: false,
            D: false,
            P: false,
          }
          if (module.subModules && module.subModules.length > 0) {
            initModules(module.subModules)
          }
        }
      })
    }
    if (this.moduleList && this.moduleList.length > 0) {
      initModules(this.moduleList)
    }
  }

  addRoleOk(): void {
    const modulePermissions: { [key: string]: string[] } = {}

    // Build permissions from permissionForm
    Object.keys(this.permissionForm).forEach((moduleId) => {
      const perms = this.permissionForm[moduleId]

      if (moduleId && typeof perms === 'object' && perms !== null) {
        const permArray: string[] = []
        // Only process known permission types
        const permTypes = ['R', 'E', 'A', 'D', 'P']
        permTypes.forEach((perm) => {
          if (perms[perm] === true) {
            permArray.push(perm)
          }
        })
        if (permArray.length > 0) {
          modulePermissions[moduleId] = permArray
        }
      }
    })

    // 1 | R~E~A~D~P *
    const ModulePermission = []
    Object.keys(modulePermissions).reduce((out, moduleId) => {
      const permissionOrder = ['R', 'E', 'A', 'D', 'P']
      const permissions = modulePermissions[moduleId]
        .sort((a, b) => permissionOrder.indexOf(a) - permissionOrder.indexOf(b))
        .join('~')
      out.push(`${moduleId}|${permissions}`)
      return out
    }, ModulePermission)

    this.addRoleForm.ModulePermission = ModulePermission.join('*')
    if (this.addRoleForm.RoleId) {
      this.store.dispatch(new UserManagementActions.UpdateRole(this.addRoleForm))
    } else {
      this.store.dispatch(new UserManagementActions.AddRole(this.addRoleForm))
    }
    this.addRoleCancel()
  }

  showConfirmRoleDelete(roleId): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: 'Do you want to delete this role?',
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.store.dispatch(new UserManagementActions.DeleteRole(roleId))
      },
    })
  }

  get roleAdd(): boolean {
    return this.permission.hasAccessToMenu('roles', 'A')
  }

  get roleDel(): boolean {
    return this.permission.hasAccessToMenu('roles', 'D')
  }

  get roleUpd(): boolean {
    return this.permission.hasAccessToMenu('roles', 'E')
  }

  get grpRead(): boolean {
    return this.permission.hasAccessToMenu('groups', 'R')
  }

  getRoleList(): void {
    this.store.dispatch(new UserManagementActions.RoleList())
    this.store.pipe(select(Reducers.getRoleList)).subscribe((state) => {
      this.roleList = state.Roles
      setTimeout(() => {
        if (this.roleList) {
          this.pageTotal = this.roleList.length
          this.filterRole()
        }
      }, 25)
    })
  }

  getModuleList() {
    this.store.dispatch(new UserManagementActions.ModuleList())
    this.store.pipe(select(Reducers.getModuleList)).subscribe((state) => {
      let data = state.ModuleList
      if (data) {
        this.moduleList = []
        let modules = data
        modules.filter((a) => {
          if (a['status'] == 'A') {
            if (a['moduleName'] == 'report') {
              a['subModules'].sort((a, b) => {
                if (a['moduleName'] == 'wdr')
                  a['moduleDescription'] = 'Wagering Balance Detailed Report (Per Account)'
                let x = a.moduleDescription.toLowerCase()
                let y = b.moduleDescription.toLowerCase()

                if (x < y) return -1
                if (x > y) return 1
                return 0
              })
            }
            this.moduleList.push(a)
          }
        })
        this.groupModulesByProgram()
      }
    })
  }

  groupModulesByProgram() {
    this.groupedModules = this.permissionNormalization.groupModulesByProgram(this.moduleList)
  }

  JsonToCSV(title: string, pdf?: boolean): void {
    this.downloading = true
    this.setOptions()
    this.setJson(title, pdf)
  }

  setOptions(): void {
    let start = '',
      end = ''
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'

    start = this.misc.defaultReportStartDate
    end = this.misc.defaultReportEndDate

    if (date[0] && date[1]) {
      start = moment(date[0]).format(date_format)
      end = moment(date[1]).format(date_format)
      this.selected_day = start + ';' + end
    }

    if (this.search == true) this.pageIndex = 1
    this.search = false

    if ((this.filterBy && this.keyword) || (this.dateRange && this.dateRange.length > 0)) {
      let filters = this.filterBy.length > 0 ? this.filterBy : this.defFilterBy
      let filterby = filters
        .join('|')
        .toLowerCase()
        .replace(/_/g, '')
        .replace(/currency/gi, '')
      this.options = {
        filter: '',
        value: this.keyword,
        startdate: start,
        enddate: end,
      }
    } else {
      this.options = ''
    }
  }

  setJson(title: string, pdf?: boolean): void {
    if (title === 'Roles') {
      this.report_data = []
      this.loadingJson = true
      this.JsonData = ''
      this.JsonTable = this.filteredRoleList
      this.loadingJson = false
      this.downloading = false

      this.JsonFields = [
        'Role Name',
        'Role Description',
        'Group Name',
        'Module Path',
        'Read',
        'Edit',
        'Add',
        'Delete',
        'Process',
      ]

      this.report_fields = [
        { title: 'Role Name', dataIndex: 'roleName' },
        { title: 'Role Description', dataIndex: 'roleDesc' },
        { title: 'Group Name', dataIndex: 'groupName' },
        { title: 'Module Path', dataIndex: 'modulePath' },
        { title: 'Read', dataIndex: 'read' },
        { title: 'Edit', dataIndex: 'edit' },
        { title: 'Add', dataIndex: 'add' },
        { title: 'Delete', dataIndex: 'delete' },
        { title: 'Process', dataIndex: 'process' },
      ]

      const pdfData: any[] = []

      this.JsonTable.forEach((element: any, roleIndex: number) => {
        const roleName = element['rolesName'] || ''
        const roleDesc = element['rolesDesc'] || ''
        const groupName = element['groupName'] || ''

        if (roleIndex > 0) {
          this.JsonData += ',,,,,,,,\n'
        }

        const collectModules = (modules: any[], parentPath: string = ''): any[] => {
          const result: any[] = []

          modules
            .filter((m) => m.status == 'A')
            .forEach((module) => {
              const currentPath = parentPath
                ? `${parentPath} > ${module.moduleDescription || module.moduleName}`
                : module.moduleDescription || module.moduleName

              const permissionData = element['modulePermissions']?.find(
                (p: any) => p.moduleId === module.moduleId,
              )

              result.push({
                module: permissionData,
                moduleInList: module,
                path: currentPath,
              })

              if (module.subModules && module.subModules.length > 0) {
                result.push(...collectModules(module.subModules, currentPath))
              }
            })

          return result
        }

        if (this.moduleList && this.moduleList.length > 0) {
          const modulesWithPaths = collectModules(this.moduleList)
          modulesWithPaths.sort((a: any, b: any) => a.path.localeCompare(b.path))

          modulesWithPaths.forEach((item: any, moduleIndex: number) => {
            const currentModuleAllowedPerms =
              item.moduleInList.status == 'A'
                ? (item.moduleInList.moduleAllowedPermission || '').split('~')
                : []

            const rolePermissionsStr = item.module ? item.module.rolePermissions || '' : ''
            let allowedPerms: string[] = []
            if (rolePermissionsStr) {
              const permParts = rolePermissionsStr.includes('*')
                ? rolePermissionsStr
                    .split('*')
                    .filter((p: string) => p)
                    .map((p: string) => p.split('~'))
                    .flat()
                : rolePermissionsStr.split('~')
              allowedPerms = permParts.filter((p: string) => p)
            }

            const getPermStatus = (permType: string): string => {
              if (
                currentModuleAllowedPerms.length === 0 ||
                !currentModuleAllowedPerms.includes(permType)
              ) {
                return 'DISABLED'
              }
              if (!item.module) {
                return 'NO'
              }
              if (allowedPerms.length === 0) {
                return 'NO'
              }
              if (!allowedPerms.includes(permType)) {
                return 'NO'
              }
              return 'YES'
            }

            const rowData = [
              moduleIndex === 0 ? `"${roleName}"` : '""',
              moduleIndex === 0 ? `"${roleDesc}"` : '""',
              moduleIndex === 0 ? `"${groupName}"` : '""',
              `"${item.path}"`,
              getPermStatus('R'),
              getPermStatus('E'),
              getPermStatus('A'),
              getPermStatus('D'),
              getPermStatus('P'),
            ]

            this.JsonData += rowData.join(',')
            this.JsonData += '\n'

            pdfData.push({
              roleName: moduleIndex === 0 ? roleName : '',
              roleDesc: moduleIndex === 0 ? roleDesc : '',
              groupName: moduleIndex === 0 ? groupName : '',
              modulePath: item.path,
              read: getPermStatus('R'),
              edit: getPermStatus('E'),
              add: getPermStatus('A'),
              delete: getPermStatus('D'),
              process: getPermStatus('P'),
            })
          })
        } else {
          const rowData = [
            `"${roleName}"`,
            `"${roleDesc}"`,
            `"${groupName}"`,
            '""',
            '',
            '',
            '',
            '',
            '',
          ]
          this.JsonData += rowData.join(',')
          this.JsonData += '\n'

          pdfData.push({
            roleName: roleName,
            roleDesc: roleDesc,
            groupName: groupName,
            modulePath: '',
            read: '',
            edit: '',
            add: '',
            delete: '',
            process: '',
          })
        }
      })

      this.report_data = pdfData
      this.JsonTable = pdfData
    }

    this.printCSV(title, pdf)
    this.report_title = title
  }

  updateDateTime(): void {
    this.doc_gen = moment().format('MMMM-DD-YYYY HH:mm:ss').replace(/(-)/g, ' ')
  }

  printCSV(title: string, pdf?: boolean): void {
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10)
    this.updateDateTime()

    let date = this.dateRange
    let date_format = 'MMMM-DD-YYYY'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''
    const cols = this.JsonFields.length - 2
    const comma = ','

    let splitDays = this.selected_day.split(';')
    this.period =
      splitDays.length == 1 && splitDays[0]
        ? moment(splitDays).format(date_format).replace(/(-)/g, ' ')
        : start && end
          ? moment(splitDays[0]).format(date_format).replace(/(-)/g, ' ') +
            ' - ' +
            moment(splitDays[1]).format(date_format).replace(/(-)/g, ' ')
          : ''
    var csvStr = ''
    csvStr += 'Version Number: ' + this.version + '\n'
    csvStr += this.period ? 'Date/Time Period: ' + this.period + '\n' : ''
    csvStr += 'Document Generated: ' + this.doc_gen + '\n'
    csvStr += title + '\n\n'

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)

    this.report_data = this.JsonTable
    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = title + ' ' + this.version + ' ' + this.formattedDate + '.csv'
      hiddenElement.style.verticalAlign = 'sub'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.report_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; margin: 0.2in 0.5in 0.5in 0.5in; } }`
          document.head.appendChild(style)
          this.printService.print({
            printSectionId: 'reportpdf',
            printTitle:
              this.report_title +
              ' - ' +
              this.metadata.title +
              ' ' +
              this.version +
              ' ' +
              this.formattedDate,
            useExistingCss: true,
          })
        }
      }, 500)
    }
  }

  onPageIndexChange(newIndex: number): void {
    this.pageIndex = newIndex
    this.pageIndexChanged.emit(newIndex)
    this.filterRole()
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize
    this.pageIndex = 1
    this.pageSizeChanged.emit(newSize)
    this.filterRole()
  }

  getCategoryKeys(): string[] {
    return ['organization', 'koin-life', 'koin-direct']
  }

  getCategoryLabel(key: string): string {
    const labels = {
      organization: 'ORGANIZATION',
      'koin-life': 'KOIN LIFE',
      'koin-direct': 'KOIN DIRECT',
    }
    return labels[key] || key.toUpperCase()
  }

  getModuleCheckState(module: any, perm: string, parentModule?: any, level?: number): boolean {
    const isChecked = this.permissionForm[module.moduleId]?.[perm] || false
    if (!level || level === 0) return isChecked
    return isChecked && this.modules[parentModule?.moduleId + '|' + perm]
  }

  getModuleDisabledState(module: any, perm: string, parentModule?: any, level?: number): boolean {
    if (!module.moduleAllowedPermission.includes(perm)) return true
    if (!level || level === 0) return false
    return !this.modules[parentModule?.moduleId + '|' + perm]
  }

  getPermissionCheckState(module: any): boolean | null {
    const permissions = ['R', 'E', 'A', 'D', 'P']
    const allowedPerms = permissions.filter((p) => module.moduleAllowedPermission?.includes(p))

    if (allowedPerms.length === 0) return false

    const checkedCount = allowedPerms.filter(
      (p) => this.permissionForm[module.moduleId]?.[p],
    ).length

    // Return true if all checked, false if none checked, null if some checked (indeterminate)
    if (checkedCount === allowedPerms.length) return true
    if (checkedCount === 0) return false
    return null
  }

  onParentPermissionChange(module: any): void {
    const permissions = ['R', 'E', 'A', 'D', 'P']

    // If indeterminate or unchecked, check all allowed permissions
    // If all checked, uncheck all permissions
    const currentState = this.getPermissionCheckState(module)
    const shouldCheck = currentState !== true

    permissions.forEach((perm) => {
      if (module.moduleAllowedPermission?.includes(perm)) {
        this.permissionForm[module.moduleId][perm] = shouldCheck
      }
    })

    // Uncheck children if unchecking parent
    if (!shouldCheck && module.subModules && module.subModules.length > 0) {
      this.uncheckChildPermissions(module.subModules)
    }

    this.onChange()
  }

  onPermissionChange(module: any, perm: string): void {
    const isChecked = this.permissionForm[module.moduleId][perm]

    // If unchecking a parent permission, uncheck all children for that permission
    if (!isChecked && module.subModules && module.subModules.length > 0) {
      this.uncheckChildPermissionType(module.subModules, perm)
    }

    this.onChange()
  }

  uncheckChildPermissions(subModules: any[]): void {
    subModules.forEach((subModule) => {
      if (this.permissionForm[subModule.moduleId]) {
        this.permissionForm[subModule.moduleId]['R'] = false
        this.permissionForm[subModule.moduleId]['E'] = false
        this.permissionForm[subModule.moduleId]['A'] = false
        this.permissionForm[subModule.moduleId]['D'] = false
        this.permissionForm[subModule.moduleId]['P'] = false
      }
      if (subModule.subModules && subModule.subModules.length > 0) {
        this.uncheckChildPermissions(subModule.subModules)
      }
    })
  }

  uncheckChildPermissionType(subModules: any[], perm: string): void {
    subModules.forEach((subModule) => {
      if (this.permissionForm[subModule.moduleId]) {
        this.permissionForm[subModule.moduleId][perm] = false
      }
      if (subModule.subModules && subModule.subModules.length > 0) {
        this.uncheckChildPermissionType(subModule.subModules, perm)
      }
    })
  }

  isPermissionDisabled(module: any, perm: string, parentModule?: any, level?: number): boolean {
    // Root level permissions are never disabled by parent
    if (!level || level === 0) {
      return !module.moduleAllowedPermission?.includes(perm)
    }

    // Child permissions are disabled if:
    // 1. The permission is not allowed for this module
    // 2. The parent doesn't have this permission checked
    const parentHasPermission = parentModule && this.permissionForm[parentModule.moduleId]?.[perm]
    const permissionNotAllowed = !module.moduleAllowedPermission?.includes(perm)

    return permissionNotAllowed || !parentHasPermission
  }

  onChange(): void {
    this.modifiedCheck = true
    this.isRoleModified = true
  }

  findModuleIdByName(moduleName: string): string | null {
    const findInModules = (modules: any[]): string | null => {
      for (const module of modules) {
        if (module.moduleName === moduleName) {
          return module.moduleId
        }
        if (module.subModules && module.subModules.length > 0) {
          const found = findInModules(module.subModules)
          if (found) return found
        }
      }
      return null
    }
    return findInModules(this.moduleList)
  }
}

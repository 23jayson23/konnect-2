import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { select, Store } from '@ngrx/store'
import * as moment from 'moment'
import { NzModalService, NzNotificationService } from 'ng-zorro-antd'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'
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

@Component({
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
    ModulePermission: '',
  }

  addPermCheck: any[] = []
  allowedPermissions: any[] = []
  isRoleModified = false
  isCheckingButton = false
  modifiedCheck = false
  isRoleModifiedButton = false
  previousValue: any = {}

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
  ) {
    this.metadata = this.config.getMetadataConfig()
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' ? '' : this.config.getVersion()
    }`
  }

  ngOnInit(): void {
    if (!this.permission.hasAccessToMenu('groups', 'R')) {
      this.listOfColumnRole = this.listOfColumnRole.filter(x => x.title !== 'Group Name')
    }
    this.getRoleList()
    this.getModuleList()
    this.store.pipe(select(Reducers.getGroupList)).subscribe(state => {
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
    const filtered = this.roleFilter ? fuse.search(this.roleFilter).map(item => item.item) : lists
    const startIndex = (this.pageIndex - 1) * this.pageSize
    const endIndex = startIndex + this.pageSize
    this.filteredRoleList = filtered.slice(startIndex, endIndex)
  }

  addRole(roleData?): void {
    this.isRoleModified = false
    this.modifiedCheck = false
    this.allowedPermissions = []
    this.addPermCheck = []
    this.modules = {}
    if (roleData) {
      this.addRoleForm.RoleId = roleData.rolesId
      this.addRoleForm.RoleName = roleData.rolesName
      this.addRoleForm.RoleDescription = roleData.rolesDesc
      this.addRoleForm.GroupId = roleData.rolesGroupId
      const processModule = (module: any) => {
        const permissionData = roleData.modulePermissions.find(p => p.moduleId === module.moduleId)

        if (permissionData) {
          this.modules[permissionData.moduleName + '|R'] = false
          this.modules[permissionData.moduleName + '|E'] = false
          this.modules[permissionData.moduleName + '|A'] = false
          this.modules[permissionData.moduleName + '|D'] = false
          this.modules[permissionData.moduleName + '|P'] = false

          let a = permissionData.rolePermissions.split('*')
          a.map(perm => {
            if (perm.includes('~')) {
              let b = perm.split('~')
              b.map(type => {
                perm = '|' + type
                if (module.moduleAllowedPermission.includes(type)) {
                  if (this.addPermCheck.indexOf(permissionData.moduleId + perm) === -1)
                    this.addPermCheck.push(permissionData.moduleId + perm)
                  this.modules[permissionData.moduleName + perm] = true
                  if (
                    this.allowedPermissions.indexOf({
                      module: permissionData.moduleId,
                      perms: perm,
                    }) === -1
                  )
                    this.allowedPermissions.push({
                      module: permissionData.moduleId,
                      perms: perm,
                    })
                }
              })
            } else {
              perm = '|' + perm
              if (module.moduleAllowedPermission.includes(perm.replace('|', ''))) {
                if (this.addPermCheck.indexOf(permissionData.moduleId + perm) === -1)
                  this.addPermCheck.push(permissionData.moduleId + perm)
                this.modules[permissionData.moduleName + perm] = true
                if (
                  this.allowedPermissions.indexOf({
                    module: permissionData.moduleId,
                    perms: perm,
                  }) === -1
                )
                  this.allowedPermissions.push({
                    module: permissionData.moduleId,
                    perms: perm,
                  })
              }
            }
          })

          let toRemove = []
          this.allowedPermissions.map(a => {
            if (a.module == permissionData.moduleId) {
              if (toRemove.indexOf(a.perms) === -1) toRemove.push(a.perms)
            }
          })

          this.removePermissionsAll(permissionData.moduleId, toRemove, '|All')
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
    this.addPermCheck = []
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

  getPerm(module) {
    let perms = ['|R', '|E', '|A', '|D', '|P']
    if (module >= 1 && module <= 4) perms = ['|R', '|E', '|A', '|P']
    else if (module == 6 || module == 10 || module == 16) perms = ['|R', '|E', '|A', '|D']
    else if (
      (module >= 5 && module <= 9) ||
      module == 14 ||
      module == 17 ||
      (module >= 18 && module <= 20)
    )
      perms = ['|R']
    else if ((module >= 11 && module <= 13) || module == 15 || module == 45 || module == 43)
      perms = ['|R', '|E']
    this.allowedPermissions.map(a => {
      if (a.module == module) perms.push(a.perms)
    })
    return perms
  }

  permChange(event, moduleId, type, parent?, parentId?, menuId?) {
    let stat = event.target.checked
    let c = moduleId + type
    let perms = this.getPerm(moduleId)
    this.modifiedCheck = stat
    if (type != '|All') {
      if (stat) {
        if (this.addPermCheck.indexOf(c) === -1) this.addPermCheck.push(c)
      } else {
        this.addPermCheck = this.addPermCheck.map(data => {
          if (data !== c) return data
        })
      }
      this.addPermCheck = this.addPermCheck.filter(function(x) {
        return x !== undefined
      })
      this.addPermCheck = this.addPermCheck.filter(function(x) {
        return x !== '|All'
      })

      this.removePermissionsAll(moduleId, perms, type, parent)
    }
    if (parent && Array.isArray(parent.SubModules) && type != '|All') {
      parent.SubModules.map(sub => {
        this.modules[sub.moduleName + type] = stat
        let d = sub.ModuleId + type

        if (stat) {
          if (this.addPermCheck.indexOf(d) === -1) this.addPermCheck.push(d)
        } else {
          this.addPermCheck = this.addPermCheck.map(data => {
            if (data !== d) return data
          })
        }
        sub.SubModules.map(subsub => {
          this.modules[sub.moduleName + type] = stat
          let f = subsub.ModuleId + type

          if (stat) {
            if (this.addPermCheck.indexOf(f) === -1) this.addPermCheck.push(f)
          } else {
            this.addPermCheck = this.addPermCheck.map(data => {
              if (data !== f) return data
            })
          }
        })
        this.addPermCheck = this.addPermCheck.filter(function(x) {
          return x !== undefined
        })
        this.addPermCheck = this.addPermCheck.filter(function(x) {
          return x !== '|All'
        })
      })
    }
    if (type == '|All') {
      perms.map(p => {
        this.modules[parent.moduleName + p] = stat
        if (stat) {
          if (this.addPermCheck.indexOf(moduleId + p) === -1) this.addPermCheck.push(moduleId + p)
          if (this.addPermCheck.indexOf(moduleId + '|All') === -1)
            this.addPermCheck.push(moduleId + '|All')
        } else {
          this.addPermCheck = this.addPermCheck.map(data => {
            if (data !== moduleId + p) return data
          })
          let index = this.addPermCheck.indexOf(moduleId + '|All')
          if (index > -1) this.addPermCheck.splice(index, 1)
        }

        this.removePermissionsAll(moduleId, perms, type, parent)
      })
    }
    this.addPermCheck = this.addPermCheck.filter(function(x) {
      return x !== undefined
    })
    this.addPermCheck = this.addPermCheck.filter(function(x) {
      return x !== '|All'
    })
  }

  removePermissionsAll(moduleId, perms, type, parent?) {
    let checker = (arr, target) => target.every(v => arr.includes(moduleId + v))
    if (checker(this.addPermCheck, perms)) this.addPermCheck.push(moduleId + '|All')
    else {
      let index = this.addPermCheck.indexOf(moduleId + '|All')
      if (index > -1) this.addPermCheck.splice(index, 1)

      if (parent) {
        parent.subModules.map(a => {
          let childRemoveIndex = []
          if (type == '|All') {
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|R'))
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|E'))
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|A'))
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|D'))
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|P'))
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + '|All'))
          } else {
            childRemoveIndex.push(this.addPermCheck.indexOf(a.moduleId + type))
          }
          for (let i = 0; i < childRemoveIndex.length; i++) {
            if (childRemoveIndex[i] > -1) this.addPermCheck.splice(childRemoveIndex[i], 1)
          }

          a.subModules.map(b => {
            let gChildRemoveIndex = []
            if (type == '|All') {
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|R'))
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|E'))
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|A'))
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|D'))
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|P'))
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + '|All'))
            } else {
              gChildRemoveIndex.push(this.addPermCheck.indexOf(b.moduleId + type))
            }
            for (let i = 0; i < gChildRemoveIndex.length; i++) {
              if (gChildRemoveIndex[i] > -1) this.addPermCheck.splice(gChildRemoveIndex[i], 1)
            }
          })
        })
      }
    }
  }

  addRoleOk(): void {
    let a = []
    let sortedPerm = []

    this.addPermCheck.map(data => {
      let v = data.toString().split('|')
      if (!a[v[0]]) a[v[0]] = []
      if (a[v[0]].indexOf(v[1]) === -1 && v[1] && v[1] != 'All') a[v[0]].push(v[1])
      if (a[v[0]].length == 0) a.splice(a.indexOf(a[v[0]]), 1)
    })

    a.map((data, key) => {
      data.filter(n => n)
      if (data) sortedPerm.push(key + '|' + data.join('~'))
    })

    this.addRoleForm.ModulePermission = sortedPerm.join('*')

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
    this.store.pipe(select(Reducers.getRoleList)).subscribe(state => {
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
    this.store.pipe(select(Reducers.getModuleList)).subscribe(state => {
      let data = state.ModuleList
      if (data) {
        this.moduleList = []
        let modules = data
        modules.filter(a => {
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
            .filter(m => m.status == 'A')
            .forEach(module => {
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
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY HH:mm:ss')
      .replace(/(-)/g, ' ')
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
        ? moment(splitDays)
            .format(date_format)
            .replace(/(-)/g, ' ')
        : start && end
        ? moment(splitDays[0])
            .format(date_format)
            .replace(/(-)/g, ' ') +
          ' - ' +
          moment(splitDays[1])
            .format(date_format)
            .replace(/(-)/g, ' ')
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
          document.getElementById('printPDF').click()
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
    const isChecked = this.addPermCheck.includes(module.moduleId + '|' + perm)
    if (!level || level === 0) return isChecked
    return isChecked && this.modules[parentModule?.moduleName + '|' + perm]
  }

  getModuleDisabledState(module: any, perm: string, parentModule?: any, level?: number): boolean {
    if (!module.moduleAllowedPermission.includes(perm)) return true
    if (!level || level === 0) return false
    return !this.modules[parentModule?.moduleName + '|' + perm]
  }
}

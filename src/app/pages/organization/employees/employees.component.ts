import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { NzNotificationService } from 'ng-zorro-antd'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { LocalService } from 'src/app/services/local.service'
import { Permission } from 'src/app/services/permission'
import * as Reducers from 'src/app/store/reducers'
import * as UserManagementActions from 'src/app/store/userManagement/actions'
import { userManagementService } from 'src/app/services/userManagement/index'

interface DataItem {
  employeeid: string
  lastname: string
  firstname: string
  title: string
  created: string
  modified: string
  status: string
}

interface UserDataItem {
  username: string
  lastName: string
  firstName: string
  roleName: string
  groupName: string
  createdDate: string
  lastLogin: string
  passwordChangeDate: string
  updateDate: string
  status: string
}

interface GroupDataItem {
  groupsId: string
  groupsCode: string
  groupsName: string
  groupsDescription: string
  groupsCreateDate: string
  groupsUpdateDate: string
}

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
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss'],
})
export class EmployeesComponent implements OnInit {
  confirmModal?: NzModalRef
  isEdit = false
  public selectedValue = 'Role'
  resetUsername: any
  resetSuccessData = {
    TemporaryPassword: '',
  }
  newAccount: Boolean = false
  newUserData = {
    TemporaryPassword: '',
    user: '',
  }
  modules = {}
  downloading: boolean = false
  invalidFormatError = false
  dateRange: any = []
  selected_day: any = ''
  pageSize = 10
  pageIndex = 1
  pageTotal = 0
  keyword: any = ''
  defFilterBy: any = []
  hasPdf = true
  metadata
  tabs = [
    {
      name: 'Users',
      key: '1',
      code: 'users',
    },
    {
      name: 'Groups',
      key: '2',
      code: 'groups',
    },
    {
      name: 'Roles',
      key: '3',
      code: 'roles',
    },
  ]
  tabsWithPermissions = []
  listOfColumnUser = [
    // {
    //   title: 'Employee ID',
    //   sortOrder: null,
    //   sortFn: (a: UserDataItem, b: UserDataItem) => a.UserId.localeCompare(b.UserId),
    //   sortDirections: ['ascend', 'descend', null],
    // },

    {
      title: 'First Name',
      sortOrder: null,
      dataIndex: 'firstName',
      width: '120px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.firstName.trim().localeCompare(b.firstName.trim()),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Name',
      sortOrder: null,
      dataIndex: 'lastName',
      width: '120px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.lastName.trim().localeCompare(b.lastName.trim()),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Username',
      sortOrder: null,
      dataIndex: 'username',
      width: '200px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.username.trim().localeCompare(b.username.trim()),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Role',
      sortOrder: null,
      dataIndex: 'roleName',
      width: '100px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.roleName.trim().localeCompare(b.roleName.trim()),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Group',
      sortOrder: null,
      dataIndex: 'groupName',
      width: '100px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.groupName.trim().localeCompare(b.groupName.trim()),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Date Created',
      sortOrder: null,
      dataIndex: 'createdDate',
      width: '180px',
      sortFn: (a: UserDataItem, b: UserDataItem) => a.createdDate.localeCompare(b.createdDate),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Login',
      sortOrder: null,
      dataIndex: 'lastLogin',
      width: '180px',
      sortFn: (a: UserDataItem, b: UserDataItem) => a.lastLogin.localeCompare(b.lastLogin),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Password Change',
      sortOrder: null,
      dataIndex: 'passwordChangeDate',
      width: '200px',
      sortFn: (a: UserDataItem, b: UserDataItem) =>
        a.passwordChangeDate.localeCompare(b.passwordChangeDate),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Date Deactivated',
      sortOrder: null,
      dataIndex: 'updateDate',
      width: '180px',
      sortFn: (a: UserDataItem, b: UserDataItem) => a.updateDate.localeCompare(b.updateDate),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sortOrder: null,
      width: '100px',
      sortFn: (a: UserDataItem, b: UserDataItem) => a.status.localeCompare(b.status),
      sortDirections: ['ascend', 'descend', null],
    },
  ]

  listOfColumnGroup = [
    {
      title: 'Group ID',
      sortOrder: null,
      dataIndex: 'groupsId',
      width: '120px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsId.localeCompare(b.groupsId, 'en', { numeric: true }),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
    {
      title: 'Group Code',
      sortOrder: null,
      dataIndex: 'groupsCode',
      width: '120px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsCode.trim().localeCompare(b.groupsCode.trim()),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
    {
      title: 'Group Name',
      sortOrder: null,
      dataIndex: 'groupsName',
      width: '120px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsName.trim().localeCompare(b.groupsName.trim()),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
    {
      title: 'Group Description',
      sortOrder: null,
      dataIndex: 'groupsDescription',
      width: '150px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsDescription.trim().localeCompare(b.groupsDescription.trim()),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
    {
      title: 'Date Created',
      sortOrder: null,
      dataIndex: 'groupsCreateDate',
      width: '150px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsCreateDate.localeCompare(b.groupsCreateDate),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
    {
      title: 'Date Updated',
      sortOrder: null,
      dataIndex: 'groupsUpdateDate',
      width: '120px',
      sortFn: (a: GroupDataItem, b: GroupDataItem) =>
        a.groupsUpdateDate.localeCompare(b.groupsUpdateDate),
      sortDirections: ['ascend', 'descend', null],
      class: 'text-center',
    },
  ]

  listOfColumnRole = [
    // {
    //   title: 'Role ID',
    //   sortOrder: null,
    //   sortFn: (a: RoleDataItem, b: RoleDataItem) => a.RoleId.localeCompare(b.RoleId),
    //   sortDirections: ['ascend', 'descend', null],
    // },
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
    // {
    //   title: 'Group ID',
    //   sortOrder: null,
    //   sortFn: (a: RoleDataItem, b: RoleDataItem) => a.GroupId.localeCompare(b.GroupId),
    //   sortDirections: ['ascend', 'descend', null],
    // },
    {
      title: 'Group Name',
      sortOrder: null,
      dataIndex: 'groupName',
      width: '120px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.groupName.localeCompare(b.groupName),
      sortDirections: ['ascend', 'descend', null],
    },
    // {
    //   title: 'Date Transaction',
    //   sortOrder: null,
    //   sortFn: (a: RoleDataItem, b: RoleDataItem) => a.CreateDate.localeCompare(b.CreateDate),
    //   sortDirections: ['ascend', 'descend', null],
    // },
    {
      title: 'Date Created',
      dataIndex: 'createdDate',
      sortOrder: null,
      width: '150px',
      sortFn: (a: RoleDataItem, b: RoleDataItem) => a.createdDate.localeCompare(b.createdDate),
      sortDirections: ['ascend', 'descend', null],
    },
  ]
  public resetSuccessModal = false
  public UserModal = false
  public GroupModal = false
  public RoleModal = false
  public resetPasswordModal = false
  public resetSuccessPasswordModal = false

  loading: boolean = false
  userList: DataItem[] = []
  groupList: DataItem[] = []
  roleList: DataItem[] = []
  moduleList: DataItem[] = []

  filteredUserList: DataItem[] = []
  filteredGroupList: DataItem[] = []
  filteredRoleList: DataItem[] = []

  addUserForm: any = {}

  editGroupForm: any = {
    GroupId: '',
    GroupCode: '',
    GroupName: '',
    GroupDescription: '',
    GroupProgramId: '-1',
  }

  addRoleForm: any = {
    RoleId: '',
    RoleName: '',
    RoleDescription: '',
    GroupId: '',
    ModulePermission: '',
  }

  addPermCheck: any = []
  disableCheck: any = []
  permCheckSorted: DataItem[] = []
  userFilter: any
  groupFilter: any
  roleFilter: any
  filterBy: [] = []
  settings = {}
  form: FormGroup
  statColors: any = []

  constructor(
    private modal: NzModalService,
    private store: Store<any>,
    public permission: Permission,
    private userManagementService: userManagementService,
    private fb: FormBuilder,
    public misc: MiscFunctions,
    private notification: NzNotificationService,
    private config: ConfigService,
    private router: Router,
    private localService: LocalService,
  ) {
    this.form = fb.group({
      username: ['', [Validators.required]],
      role: ['', [Validators.required]],
      fname: ['', [Validators.required]],
      lname: ['', [Validators.required]],
      mobile: [''],
      status: [''],
    })
    this.metadata = this.config.getMetadataConfig()
  }
  userAdd: boolean = false
  userDel: boolean = false
  userUpd: boolean = false
  roleAdd: boolean = false
  roleDel: boolean = false
  roleUpd: boolean = false
  grpAdd: boolean = false
  grpDel: boolean = false
  grpUpd: boolean = false
  grpRead: boolean = false

  ngOnInit(): void {
    this.getReadAccess()
    let tabToSelect = '1'
    if (this.permission.hasAccessToMenu('organization:users', 'R')) {
      tabToSelect = '1'
    } else if (this.permission.hasAccessToMenu('groups', 'R')) {
      tabToSelect = '2'
    } else if (this.permission.hasAccessToMenu('roles', 'R')) {
      tabToSelect = '3'
    }
    this.clickTab(tabToSelect)
    this.settings = this.permission.loginSettings()
    this.userAdd = this.permission.hasAccessToMenu('organization:users', 'A')
    this.userDel = this.permission.hasAccessToMenu('organization:users', 'D')
    this.userUpd = this.permission.hasAccessToMenu('organization:users', 'E')

    this.roleAdd = this.permission.hasAccessToMenu('roles', 'A')
    this.roleDel = this.permission.hasAccessToMenu('roles', 'D')
    this.roleUpd = this.permission.hasAccessToMenu('roles', 'E')

    this.grpAdd = this.permission.hasAccessToMenu('groups', 'A')
    this.grpDel = this.permission.hasAccessToMenu('groups', 'D')
    this.grpUpd = this.permission.hasAccessToMenu('groups', 'E')
    this.grpRead = this.permission.hasAccessToMenu('groups', 'R')
    if (!this.grpRead) {
      this.listOfColumnRole = this.listOfColumnRole.filter(x => x.title !== 'Group Name')
    }
    this.getCurrRoleList()
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
  }
  getReadAccess() {
    this.tabsWithPermissions = this.tabs
      .filter(x => this.permission.hasAccessToMenu(x.code, 'R'))
      .map(tab => {
        return tab
      })
  }
  filterUser() {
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
          : [
              'userId',
              'lastName',
              'firstName',
              'roleName',
              'groupName',
              'createdDate',
              'status',
              'email',
            ],
    }
    const lists = this.userList
    const fuse = new Fuse(lists, options)
    const startIndex = (this.pageIndex - 1) * this.pageSize
    const endIndex = startIndex + this.pageSize
    this.filteredUserList = (this.userFilter
      ? fuse.search(this.userFilter).map(item => {
          return item.item
        })
      : lists
    ).slice(startIndex, endIndex)
  }

  filterGroup(date?) {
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
          : [
              'groupsId',
              'groupsCode',
              'groupsName',
              'groupsDescription',
              'groupsCreateDate',
              'groupsUpdateDate',
            ],
    }
    const lists = this.groupList
    const fuse = new Fuse(lists, options)
    this.filteredGroupList = this.groupFilter
      ? fuse.search(this.groupFilter).map(item => {
          return item.item
        })
      : lists
    if (date) {
      this.filteredGroupList = this.filteredGroupList.filter(f => {
        let ret = false
        let startdate = new Date(
          date[0].getFullYear() +
            '-' +
            (date[0].getMonth() + 1) +
            '-' +
            date[0].getDate() +
            ' 00:00:00',
        ).getTime()
        let enddate = new Date(
          date[1].getFullYear() +
            '-' +
            (date[1].getMonth() + 1) +
            '-' +
            date[1].getDate() +
            ' 23:59:59',
        ).getTime()
        let currentdate = new Date(f['groupsCreateDate']).getTime()
        if (currentdate >= startdate && currentdate <= enddate) ret = true

        return ret
      })
    }
  }

  filterRole() {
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
    this.filteredRoleList = this.roleFilter
      ? fuse.search(this.roleFilter).map(item => {
          return item.item
        })
      : lists
  }

  getUserList() {
    this.store.dispatch(new UserManagementActions.UserList())
    this.store.pipe(select(Reducers.getUserList)).subscribe(state => {
      this.userList = state.Users
      setTimeout(() => {
        if (this.userList) {
          this.pageTotal = this.userList.length
          this.filterUser()
        }
      }, 25)
    })
  }

  getGroupList() {
    this.store.dispatch(new UserManagementActions.GroupList())
    this.store.pipe(select(Reducers.getGroupList)).subscribe(state => {
      this.groupList = state.GroupList
      setTimeout(() => {
        if (this.groupList) {
          this.pageTotal = this.groupList.length
          this.filterGroup()
        }
      }, 25)
    })
  }
  getCurrRoleList() {
    this.store.dispatch(new UserManagementActions.RoleList())
    this.store.pipe(select(Reducers.getRoleList)).subscribe(state => {
      this.roleList = state.Roles
    })
  }
  // getGroupList() {
  //   this.store.dispatch(new UserManagementActions.GroupList())
  //   this.store.pipe(select(Reducers.getGroupList)).subscribe(state => {
  //     this.groupList = state.list
  //     setTimeout(() => {
  //       if (this.groupList) {
  //         this.filterGroup()
  //       }
  //     }, 25)
  //   })
  // }

  getRoleList() {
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
      }
    })
  }

  currentTab = '1'
  clickTab(key): void {
    this.filterBy = []
    this.userFilter = ''
    this.groupFilter = ''
    this.roleFilter = ''
    this.pageIndex = 1
    this.pageSize = 10
    this.pageTotal = 0
    this.currentTab = key
    switch (key) {
      case '1':
        this.getUserList()
        this.getCurrRoleList()
        break
      case '2':
        this.getGroupList()
        this.invalidFormatError = false
        break
      case '3':
        this.getRoleList()
        this.getModuleList()
        break
    }
  }
  viewUser(userData?): void {
    this.router.navigate([`/organization/employees/view-user/activity-history`, userData.userId])
  }
  isUserModified = false
  isGroupModified = false
  isRoleModified = false
  isCheckingButton = false
  modifiedCheck = false
  isRoleModifiedButton = false
  previousValue: any = {}
  getPreviousValue(data) {
    this.previousValue = data
  }
  addUser(userData?): void {
    this.addUserForm = {}
    this.isUserModified = false
    if (userData) {
      this.addUserForm.userId = userData.userId
      this.addUserForm.rolesId = userData.userRoleId
      this.addUserForm.username = userData.username
      this.addUserForm.firstName = userData.firstName
      this.addUserForm.lastName = userData.lastName
      this.addUserForm.email = userData.username
      this.addUserForm.mobile = this.misc.reformstring('', userData.mobile)
      this.addUserForm.dob = userData.dob ? moment(userData.dob).format('YYYY-MM-DD') : ''
      this.addUserForm.title = userData.title
      this.addUserForm.status = userData.status
    } else {
      this.isEdit = true
    }
    this.UserModal = true
  }
  addUserOk(): void {
    for (const i in this.form.controls) {
      this.form.controls[i].markAsDirty()
      this.form.controls[i].updateValueAndValidity()
    }
    if (this.form.invalid) return

    if (this.addUserForm.userId) {
      let getUser = JSON.parse(this.localService.getJsonValue('userInfo'))
      if (this.addUserForm.userId == getUser.data.userId) {
        getUser.data = {
          ...getUser.data,
          firstName: this.addUserForm.firstName,
          lastName: this.addUserForm.lastName,
          mobile: this.addUserForm.mobile,
          rolesId: this.addUserForm.rolesId,
          status: this.addUserForm.status,
        }
        this.localService.setJsonValue('userInfo', JSON.stringify(getUser))
      }
      this.store.dispatch(new UserManagementActions.UpdateUser(this.addUserForm))
    } else {
      this.userManagementService.addUser(this.addUserForm).subscribe(
        async (state: any) => {
          if (state) {
            this.newUserData = state
            this.newAccount = true
            this.getUserList()
          }
        },
        error => {
          this.addUserForm = {}
          let err = error.error
          this.notification.warning('Error', `${err.message}`)
        },
      )
    }
    this.addUserForm.UserId = ''
    this.UserModal = false
  }

  addUserCancel(): void {
    this.addUserForm = {}
    this.isEdit = false
    this.UserModal = false
  }
  groupTitle: any
  addGroup(groupData?): void {
    this.editGroupForm = {}
    this.isGroupModified = false
    this.groupTitle = 'Add Group'
    if (groupData) {
      this.editGroupForm.GroupId = groupData.groupsId
      this.editGroupForm.GroupCode = groupData.groupsCode
      this.editGroupForm.GroupProgramId = groupData.groupsProgramId
      this.editGroupForm.GroupName = groupData.groupsName
      this.editGroupForm.GroupDescription = groupData.groupsDescription
      this.groupTitle = 'Edit Group'
    }
    this.GroupModal = true
  }

  addGroupOk(): void {
    const alphanumericRegex = /^[a-zA-Z0-9][a-zA-Z0-9]*[a-zA-Z0-9]$/

    if (!alphanumericRegex.test(this.editGroupForm.GroupCode)) {
      this.invalidFormatError = true
      return
    }
    this.invalidFormatError = false

    this.editGroupForm.GroupProgramId = this.editGroupForm.GroupProgramId
      ? this.editGroupForm.GroupProgramId
      : '-1'
    this.store.dispatch(new UserManagementActions.UpdateGroup(this.editGroupForm))
    this.editGroupForm = {}
    this.GroupModal = false
  }

  addGroupCancel(): void {
    this.editGroupForm = {}
    this.GroupModal = false
    this.invalidFormatError = false
  }

  isListRole = true
  isFormRole = false

  allowedPermissions = []

  // Helper method to find a module in the moduleList (including nested subModules)
  findModuleInList(moduleId: string, moduleList: any[]): any {
    for (const module of moduleList) {
      if (module.moduleId == moduleId) {
        return module
      }
      // Check in subModules recursively
      if (module.subModules && Array.isArray(module.subModules)) {
        const found = this.findModuleInList(moduleId, module.subModules)
        if (found) return found
      }
    }
    return null
  }

  addRole(roleData?): void {
    this.isRoleModified = false
    this.modifiedCheck = false
    this.allowedPermissions = []
    this.addPermCheck = []
    this.modules = []
    if (roleData) {
      this.addRoleForm.RoleId = roleData.rolesId
      this.addRoleForm.RoleName = roleData.rolesName
      this.addRoleForm.RoleDescription = roleData.rolesDesc
      this.addRoleForm.GroupId = roleData.rolesGroupId
      /* distribute value of permission to checkboxes */
      const processModule = (module: any) => {
        // Find corresponding permission data for this module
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
                // Only add permission if it's in the module's allowed permissions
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
              // Only add permission if it's in the module's allowed permissions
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

        // Process submodules recursively
        if (module.subModules && module.subModules.length > 0) {
          module.subModules.forEach(processModule)
        }
      }

      // Iterate over moduleList instead of modulePermissions
      this.moduleList.forEach(processModule)
    }
    if (this.permission.hasAccessToMenu('groups', 'R')) this.getGroupList()
    this.getModuleList()
    this.isListRole = false
    this.isFormRole = true
    this.getPreviousValue(roleData)
    // this.RoleModal = true
  }

  addRoleCancel(): void {
    this.addPermCheck = []
    this.addRoleForm = {}
    this.isCheckingButton = false
    this.modifiedCheck = false
    this.isRoleModifiedButton = false
    // this.RoleModal = false
    this.isListRole = true
    this.isFormRole = false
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
      /* remove undefined */
      this.addPermCheck = this.addPermCheck.filter(function(x) {
        return x !== undefined
      })
      /* remove all */
      this.addPermCheck = this.addPermCheck.filter(function(x) {
        return x !== '|All'
      })

      this.removePermissionsAll(moduleId, perms, type, parent)
    }
    if (parent && Array.isArray(parent.SubModules) && type != '|All') {
      /* sub module */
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
        /* sub child module */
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
        /* remove undefined */
        this.addPermCheck = this.addPermCheck.filter(function(x) {
          return x !== undefined
        })
        /* remove all */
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
    /* remove undefined */
    this.addPermCheck = this.addPermCheck.filter(function(x) {
      return x !== undefined
    })
    /* remove All */
    this.addPermCheck = this.addPermCheck.filter(function(x) {
      return x !== '|All'
    })
  }

  removePermissionsAll(moduleId, perms, type, parent?) {
    let checker = (arr, target) => target.every(v => arr.includes(moduleId + v))
    if (checker(this.addPermCheck, perms)) this.addPermCheck.push(moduleId + '|All')
    else {
      // Parent
      let index = this.addPermCheck.indexOf(moduleId + '|All')
      if (index > -1) this.addPermCheck.splice(index, 1)

      if (parent) {
        parent.subModules.map(a => {
          // Child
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
            // Grand Child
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

    /* sort checked permission */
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

  showConfirmUserDelete(userId): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: 'Do you want to delete this user?',
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.store.dispatch(new UserManagementActions.DeleteUser(userId))
      },
    })
  }

  showConfirmGroupDelete(groupId): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: 'Do you want to delete this group?',
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.store.dispatch(new UserManagementActions.DeleteGroup(groupId))
      },
    })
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

  showConfirm(data): void {
    this.confirmModal = this.modal.confirm({
      nzTitle: 'Reset Password',
      nzContent: `<center> Do you want to reset this user's password?  <b>${data.Username}</b></center>`,
      nzCancelText: 'No',
      nzOnOk: () => this.store.dispatch(new UserManagementActions.OpsResetPwd(data)),
    })
  }
  resetPassword(userData?): void {
    this.resetUsername = userData.username
    this.resetPasswordModal = true
  }
  resetPasswordProcess(event, username?) {
    event.preventDefault()
    // this.store.dispatch(new UserManagementActions.OpsResetPwd(username))
    // this.store.pipe(select(Reducers.opsResetPwdResult)).subscribe(state => {
    //   if (state.opsResetPwdResult) {
    //     setTimeout(() => {
    //       this.resetSuccessData = state.opsResetPwdResult
    //       this.resetPasswordModal = false
    //       this.resetSuccessPasswordModal = true
    //     }, 1000)
    //   }
    // })
    return this.userManagementService.operatorResetPassword(username).subscribe(
      async (data: any) => {
        this.resetSuccessData = data
        this.resetPasswordModal = false
        this.resetSuccessPasswordModal = true
      },
      error => {
        this.resetPasswordModal = false
        let err = error.error
        this.notification.warning('Error', `${err.message}`)
      },
    )
  }
  options: any
  setOptions() {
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
    // const start = date[0] ? moment(date[0]).format(date_format) : ''
    // const end = date[1] ? moment(date[1]).format(date_format) : ''

    if (this.search == true) this.pageIndex = 1
    this.search = false

    if ((this.filterBy && this.keyword) || (this.dateRange && this.dateRange.length > 0)) {
      // this.pageIndex = this.pageIndex > 1 ? 1 : this.pageIndex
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
  search: Boolean = false
  JsonToCSV(title, pdf?) {
    this.downloading = true
    this.setOptions()
    this.setJson(title, pdf)
  }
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
  setJson(title, pdf?) {
    if (title == 'Users') {
      this.report_fields = this.listOfColumnUser
      if (this.sortField && this.sortOrder) {
        this.sortField = this.sortField.indexOf('Currency')
          ? this.sortField.replace('Currency', '')
          : this.sortField
        let isNumber = false
        if (isNumber) {
          this.filteredTable = this.filteredTable
            .slice()
            .sort((a, b) =>
              this.sortOrder == 'ascend'
                ? a[this.sortField] - b[this.sortField]
                : b[this.sortField] - a[this.sortField],
            )
        } else {
          this.filteredTable = this.filteredTable
            .slice()
            .sort((a, b) =>
              this.sortOrder == 'ascend'
                ? a[this.sortField].localeCompare(b[this.sortField])
                : b[this.sortField].localeCompare(a[this.sortField]),
            )
        }
      }
      this.loadingJson = true
      this.JsonData = ''
      this.JsonTable = this.filteredUserList
      this.loadingJson = false
      this.downloading = false

      this.JsonFields = this.listOfColumnUser.map(a => {
        return a.title
      })
      this.JsonTable.forEach(element => {
        this.JsonData += this.listOfColumnUser.map(a => {
          return element[a.dataIndex]
        })
        this.JsonData += '\n'
      })
    } else if (title == 'Groups') {
      this.report_fields = this.listOfColumnGroup
      if (this.sortField && this.sortOrder) {
        this.sortField = this.sortField.indexOf('Currency')
          ? this.sortField.replace('Currency', '')
          : this.sortField
        let isNumber = false
        if (isNumber) {
          this.filteredTable = this.filteredTable
            .slice()
            .sort((a, b) =>
              this.sortOrder == 'ascend'
                ? a[this.sortField] - b[this.sortField]
                : b[this.sortField] - a[this.sortField],
            )
        } else {
          this.filteredTable = this.filteredTable
            .slice()
            .sort((a, b) =>
              this.sortOrder == 'ascend'
                ? a[this.sortField].localeCompare(b[this.sortField])
                : b[this.sortField].localeCompare(a[this.sortField]),
            )
        }
      }
      this.loadingJson = true
      this.JsonData = ''
      this.JsonTable = this.filteredGroupList
      this.loadingJson = false
      this.downloading = false

      this.JsonFields = this.listOfColumnGroup.map(a => {
        return a.title
      })
      this.JsonTable.forEach(element => {
        this.JsonData += this.listOfColumnGroup.map(a => {
          return element[a.dataIndex]
        })
        this.JsonData += '\n'
      })
    } else if (title == 'Roles') {
      this.report_data = []
      this.loadingJson = true
      this.JsonData = ''
      this.JsonTable = this.filteredRoleList
      this.loadingJson = false
      this.downloading = false

      // Set up headers with R, E, A, D, P as columns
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

      // Set up report_fields for PDF rendering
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

      // Prepare structured data for PDF
      const pdfData: any[] = []

      this.JsonTable.forEach((element: any, roleIndex: number) => {
        const roleName = element['rolesName'] || ''
        const roleDesc = element['rolesDesc'] || ''
        const groupName = element['groupName'] || ''

        // Add placeholder row before each role (except the first one)
        if (roleIndex > 0) {
          this.JsonData += ',,,,,,,,\n'
        }

        // Helper to recursively collect all modules from moduleList
        const collectModules = (modules: any[], parentPath: string = ''): any[] => {
          const result: any[] = []

          modules
            .filter(m => m.status == 'A')
            .forEach(module => {
              const currentPath = parentPath
                ? `${parentPath} > ${module.moduleDescription || module.moduleName}`
                : module.moduleDescription || module.moduleName

              // Find permission data for this module
              const permissionData = element['modulePermissions']?.find(
                (p: any) => p.moduleId === module.moduleId,
              )

              result.push({
                module: permissionData,
                moduleInList: module,
                path: currentPath,
              })

              // Recursively collect submodules
              if (module.subModules && module.subModules.length > 0) {
                result.push(...collectModules(module.subModules, currentPath))
              }
            })

          return result
        }

        if (this.moduleList && this.moduleList.length > 0) {
          // Collect all modules from moduleList hierarchy
          const modulesWithPaths = collectModules(this.moduleList)

          // Sort modules by path alphabetically
          modulesWithPaths.sort((a: any, b: any) => a.path.localeCompare(b.path))

          modulesWithPaths.forEach((item: any, moduleIndex: number) => {
            // use allowed permission if active otherwise empty
            const currentModuleAllowedPerms =
              item.moduleInList.status == 'A'
                ? (item.moduleInList.moduleAllowedPermission || '').split('~')
                : []

            // rolePermissions could be in format like "R~E~A" or contain multiple module permissions separated by *
            const rolePermissionsStr = item.module ? item.module.rolePermissions || '' : ''
            let allowedPerms: string[] = []
            if (rolePermissionsStr) {
              // Try splitting by * first (for multiple modules), then by ~ (for individual permissions)
              const permParts = rolePermissionsStr.includes('*')
                ? rolePermissionsStr
                    .split('*')
                    .filter((p: string) => p)
                    .map((p: string) => p.split('~'))
                    .flat()
                : rolePermissionsStr.split('~')
              allowedPerms = permParts.filter((p: string) => p)
            }
            // Helper to determine permission status
            const getPermStatus = (permType: string): string => {
              // If the module doesn't allow this permission type in the current system, mark as DISABLED
              if (
                currentModuleAllowedPerms.length === 0 ||
                !currentModuleAllowedPerms.includes(permType)
              ) {
                return 'DISABLED'
              }
              // If no permission data exists for this module, all permissions are NO
              if (!item.module) {
                return 'NO'
              }
              // If rolePermissions is empty or null, all permissions are disabled
              if (allowedPerms.length === 0) {
                return 'NO'
              }
              // Split by ~ to get individual role permission types
              if (!allowedPerms.includes(permType)) {
                return 'NO'
              }
              return 'YES'
            }

            const rowData = [
              // Show role details only on first module row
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

            // Add to CSV data
            this.JsonData += rowData.join(',')
            this.JsonData += '\n'

            // Add to PDF data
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
          // If no modules in moduleList, create a single row with empty module/permission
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

          // Add to PDF data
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

      // Set the report_data for PDF rendering
      this.report_data = pdfData // it looks like this should be the one used
      this.JsonTable = pdfData // but on the render function itself replaces it with this
    }

    this.printCSV(title, pdf)
    this.report_title = title
  }
  today = new Date()
  version: any = `${this.config.getProgramVersion()}${
    this.config.getConfig().program == 'ardent' ? '' : this.config.getVersion()
  }`
  dateHeader: any = ''

  doc_gen = ''

  updateDateTime() {
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY HH:mm:ss')
      .replace(/(-)/g, ' ')
  }

  period = ''
  formattedDate: any
  printCSV(title, pdf?) {
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10) // Format: YYYY-MM-DD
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

    // if (start && end) {
    //   this.dateHeader = 'Date/Time Period ' + start + ' - ' + end + '\n'
    //   csvStr += this.dateHeader
    // }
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
  onCalendarChange(result: Array<Date | null>): void {
    if (result.length > 1) {
      this.filterGroup(result)
    }
  }

  onPageIndexChange(newIndex: number): void {
    this.pageIndex = newIndex
    if (this.currentTab == '1') this.filterUser()
    else if (this.currentTab == '2') this.filterGroup()
    else if (this.currentTab == '3') this.filterRole()
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize
    this.pageIndex = 1
    if (this.currentTab == '1') this.filterUser()
    else if (this.currentTab == '2') this.filterGroup()
    else if (this.currentTab == '3') this.filterRole()
  }

  // removeSymbols(e) {
  //   this.editGroupForm.GroupCode = this.misc.noSymbols(e)
  // }
}

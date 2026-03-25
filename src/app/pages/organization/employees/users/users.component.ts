import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { LocalService } from 'src/app/services/local.service'
import { PrintService } from 'src/app/services/print.service'
import { Permission } from 'src/app/services/permission'
import { userManagementService } from 'src/app/services/userManagement/index'
import * as Reducers from 'src/app/store/reducers'
import * as UserManagementActions from 'src/app/store/userManagement/actions'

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

@Component({
  standalone: false,
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent implements OnInit {
  confirmModal?: NzModalRef
  isEdit = false
  resetUsername: any
  resetSuccessData = {
    TemporaryPassword: '',
  }
  newAccount: Boolean = false
  newUserData = {
    TemporaryPassword: '',
    user: '',
  }
  downloading: boolean = false
  pageSize = 10
  pageIndex = 1
  pageTotal = 0
  keyword: any = ''
  defFilterBy: any = []
  hasPdf = true
  metadata: any

  listOfColumnUser = [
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

  public resetSuccessModal = false
  public UserModal = false
  public resetPasswordModal = false
  public resetSuccessPasswordModal = false

  loading: boolean = false
  userList: UserDataItem[] = []
  roleList: any[] = []
  filteredUserList: UserDataItem[] = []

  addUserForm: any = {}

  userFilter: any
  filterBy: [] = []
  settings = {}
  form: FormGroup
  statColors: any = []

  userAdd: boolean = false
  userDel: boolean = false
  userUpd: boolean = false
  isUserModified = false
  previousValue: any = {}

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
  dateRange: any = []
  selected_day: any = ''
  search: Boolean = false
  options: any
  today = new Date()
  version: any
  dateHeader: any = ''
  doc_gen = ''
  period = ''
  formattedDate: any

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
    private printService: PrintService,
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
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' ? '' : this.config.getVersion()
    }`
  }

  ngOnInit(): void {
    this.settings = this.permission.loginSettings()
    this.userAdd = this.permission.hasAccessToMenu('organization:users', 'A')
    this.userDel = this.permission.hasAccessToMenu('organization:users', 'D')
    this.userUpd = this.permission.hasAccessToMenu('organization:users', 'E')
    this.getCurrRoleList()
    this.getUserList()
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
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
    this.filteredUserList = (
      this.userFilter
        ? fuse.search(this.userFilter).map((item) => {
            return item.item
          })
        : lists
    ).slice(startIndex, endIndex)
  }

  getUserList() {
    this.store.dispatch(new UserManagementActions.UserList())
    this.store.pipe(select(Reducers.getUserList)).subscribe((state) => {
      this.userList = state.Users
      setTimeout(() => {
        if (this.userList) {
          this.pageTotal = this.userList.length
          this.filterUser()
        }
      }, 25)
    })
  }

  getCurrRoleList() {
    this.store.dispatch(new UserManagementActions.RoleList())
    this.store.pipe(select(Reducers.getRoleList)).subscribe((state) => {
      this.roleList = state.Roles
    })
  }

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
        (error) => {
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

  viewUser(userData?): void {
    this.router.navigate([`/organization/employees/view-user/activity-history`, userData.userId])
  }

  resetPassword(userData?): void {
    this.resetUsername = userData.username
    this.resetPasswordModal = true
  }

  resetPasswordProcess(event, username?) {
    event.preventDefault()
    return this.userManagementService.operatorResetPassword(username).subscribe(
      async (data: any) => {
        this.resetSuccessData = data
        this.resetPasswordModal = false
        this.resetSuccessPasswordModal = true
      },
      (error) => {
        this.resetPasswordModal = false
        let err = error.error
        this.notification.warning('Error', `${err.message}`)
      },
    )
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

  onPageIndexChange(newIndex: number): void {
    this.pageIndex = newIndex
    this.filterUser()
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize
    this.pageIndex = 1
    this.filterUser()
  }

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

  JsonToCSV(title, pdf?) {
    this.downloading = true
    this.setOptions()
    this.setJson(title, pdf)
  }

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

      this.JsonFields = this.listOfColumnUser.map((a) => {
        return a.title
      })
      this.JsonTable.forEach((element) => {
        this.JsonData += this.listOfColumnUser
          .map((a) => {
            return element[a.dataIndex]
          })
          .join(',')
        this.JsonData += '\n'
      })
    }

    this.printCSV(title, pdf)
    this.report_title = title
  }

  updateDateTime() {
    this.doc_gen = moment().format('MMMM-DD-YYYY HH:mm:ss').replace(/(-)/g, ' ')
  }

  printCSV(title, pdf?) {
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
}

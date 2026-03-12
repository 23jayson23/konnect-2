import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { NzModalService } from 'ng-zorro-antd/modal'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'
import { PrintService } from 'src/app/services/print.service'
import { Permission } from 'src/app/services/permission'
import * as Reducers from 'src/app/store/reducers'
import * as UserManagementActions from 'src/app/store/userManagement/actions'

interface GroupDataItem {
  groupsId: string
  groupsCode: string
  groupsName: string
  groupsDescription: string
  groupsCreateDate: string
  groupsUpdateDate: string
}

@Component({
  selector: 'app-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss'],
})
export class GroupsComponent implements OnInit {
  pageSize = 10
  pageIndex = 1
  pageTotal = 0
  keyword: any = ''
  defFilterBy: any = []
  hasPdf = true
  downloading: boolean = false
  metadata: any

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

  public GroupModal = false
  public invalidFormatError = false

  loading: boolean = false
  groupList: GroupDataItem[] = []
  filteredGroupList: GroupDataItem[] = []

  editGroupForm: any = {
    GroupId: '',
    GroupCode: '',
    GroupName: '',
    GroupDescription: '',
    GroupProgramId: '-1',
  }

  groupFilter: any
  filterBy: [] = []
  settings = {}
  isGroupModified = false
  groupTitle: any
  grpAdd: boolean = false
  grpDel: boolean = false
  grpUpd: boolean = false
  grpRead: boolean = false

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
    private config: ConfigService,
    public misc: MiscFunctions,
    private printService: PrintService,
  ) {
    this.metadata = this.config.getMetadataConfig()
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' ? '' : this.config.getVersion()
    }`
  }

  ngOnInit(): void {
    this.grpAdd = this.permission.hasAccessToMenu('groups', 'A')
    this.grpDel = this.permission.hasAccessToMenu('groups', 'D')
    this.grpUpd = this.permission.hasAccessToMenu('groups', 'E')
    this.grpRead = this.permission.hasAccessToMenu('groups', 'R')
    this.getGroupList()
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

  onPageIndexChange(newIndex: number): void {
    this.pageIndex = newIndex
    this.filterGroup()
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize
    this.pageIndex = 1
    this.filterGroup()
  }

  onCalendarChange(result: Array<Date | null>): void {
    if (result.length > 1) {
      this.filterGroup(result)
    }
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
    if (title == 'Groups') {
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
        this.JsonData += this.listOfColumnGroup
          .map(a => {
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
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY HH:mm:ss')
      .replace(/(-)/g, ' ')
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

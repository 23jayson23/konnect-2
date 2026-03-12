import { CurrencyPipe, DatePipe } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { NzMessageService } from 'ng-zorro-antd/message'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { NzModalService } from 'ng-zorro-antd/modal'
import { NzUploadChangeParam } from 'ng-zorro-antd/upload'
import { MiscFunctions } from 'src/app/misc'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission/index'
import { PrintService } from 'src/app/services/print.service'
import { playerService } from 'src/app/services/player'
import { userManagementService } from 'src/app/services/userManagement'
import * as PlayerActions from 'src/app/store/player/actions'
import * as Reducers from 'src/app/store/reducers'
import { default as envConfig } from 'src/assets/config/env.json'
interface DataItem {
  playercardnumber: string
  lastname: string
  firstname: string
  modified: Date
  status: string
}

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss'],
})
export class CustomersComponent implements OnInit {
  metadata
  optionsFilter: any
  isVisible = false
  isTableVisible = false
  isDeleteConfirm = false
  errorValidation = false
  playerOnlyError = false
  alreadyExist = false
  errorDOB = false
  isConfirmationVisible = false
  constructor(
    private modal: NzModalService,
    private store: Store<any>,
    public permission: Permission,
    private playerService: playerService,
    public currencyPipe: CurrencyPipe,
    private config: ConfigService,
    public datePipe: DatePipe,
    public misc: MiscFunctions,
    private msg: NzMessageService,
    private notification: NzNotificationService,
    private router: Router,
    private userManagement: userManagementService,
    private printService: PrintService,
  ) {
    this.metadata = this.config.getMetadataConfig()
  }
  playerList: DataItem[] = []
  filteredPlayerList: DataItem[] = []
  playerFilter: any
  keyword: [] = []
  pageOptions = []
  pageSize = 10
  pageTotal = 0
  pageIndex = 1
  today = new Date()
  dateRange: any = [Date, Date]
  statColors: any = []
  playerTotal: any = []
  version: any = ''
  pdf_data: any = []
  pdf_fields: any = []
  period: any = ''
  isKD = false
  programId = ''
  ngOnInit(): void {
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
    this.getVersion()
    this.isKD = this.inferCategoryFromUrl().includes('koin-direct')

    this.userManagement
      .getModuleList()
      .toPromise()
      .then(response => {
        this.programId =
          response.data.find(program =>
            (this.isKD ? ['koin direct'] : ['koin pay', 'koin life']).includes(
              program.programName.toLowerCase(),
            ),
          )?.programId || ''
      })
      .finally(() => {
        this.initializeColumns()
      })
  }

  getVersion() {
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
        ? ''
        : this.config.getVersion()
    }`
    // return this.report.releaseVersion().subscribe(async (data: any) => {
    //   if (data.data[0].BUILD) this.version = 'v' + data.data[0].BUILD
    // })
  }

  getCustomerDetailsUrl(accountNumber: string): string[] {
    const category = this.inferCategoryFromUrl()
    return [`/${category}/customers/profile`, accountNumber]
  }

  private inferCategoryFromUrl(): string {
    const url = this.router.url
    const urlSegments = url.split('/')
    const segment = urlSegments.find(
      s => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }
  listOfColumnFilter = [
    {
      title: 'Player ID',
      dataIndex: 'ACCOUNT_NUMBER',
    },
    {
      title: 'First Name',
      dataIndex: 'FIRST_NAME',
    },
    {
      title: 'Last Name',
      dataIndex: 'LAST_NAME',
    },
    {
      title: 'Enrollment Date',
      dataIndex: 'ENROLLMENT_DATE',
    },
    {
      title: 'Last Updated By',
      dataIndex: 'LAST_UPDATED_BY',
    },
    {
      title: 'Enrollment Status',
      dataIndex: 'ENROLLMENT_STATUS',
    },
    {
      title: 'Status',
      dataIndex: 'STATUS',
    },
  ]

  personalInfoColumns: any[] = []
  listOfColumn: any[] = []

  private initializeColumns() {
    this.personalInfoColumns = !this.isKD
      ? [
          {
            title: 'First Name',
            sortOrder: null,
            dataIndex: 'firstName',
            sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
            sortDirections: ['ascend', 'descend', null],
            upload: 1,
          },
          {
            title: 'Last Name',
            sortOrder: null,
            dataIndex: 'lastName',
            sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
            sortDirections: ['ascend', 'descend', null],
            upload: 1,
          },
          {
            title: 'Date Of Birth',
            sortOrder: null,
            dataIndex: 'dob',
            sortFn: (a, b) => a.dob.localeCompare(b.dob),
            sortDirections: ['ascend', 'descend', null],
            upload: 1,
          },
        ]
      : []

    this.listOfColumn = [
      {
        title: 'Player ID',
        sortOrder: null,
        dataIndex: 'accountNumber',
        sortFn: (a, b) => a.accountNumber - b.accountNumber,
        sortDirections: ['ascend', 'descend', null],
        upload: 1,
      },
      ...this.personalInfoColumns,
      {
        title: 'Enrollment Date',
        sortOrder: null,
        dataIndex: 'accountCreationDate',
        sortFn: (a, b) => a.accountCreationDate.localeCompare(b.accountCreationDate),
        sortDirections: ['ascend', 'descend', null],
        upload: 2,
      },
      {
        title: 'Last Updated By',
        sortOrder: null,
        dataIndex: 'lastUpdatedBy',
        sortFn: (a, b) => a.lastUpdatedBy.localeCompare(b.lastUpdatedBy),
        sortDirections: ['ascend', 'descend', null],
        upload: 2,
      },
      {
        title: 'Enrollment Status',
        sortOrder: null,
        dataIndex: 'enrollmentStatus',
        sortFn: (a, b) => a.enrollmentStatus.localeCompare(b.enrollmentStatus),
        sortDirections: ['ascend', 'descend', null],
        upload: 2,
      },
      {
        title: 'Status',
        sortOrder: null,
        dataIndex: 'status',
        sortFn: (a, b) => a.status.localeCompare(b.status),
        sortDirections: ['ascend', 'descend', null],
        upload: 1,
      },
    ]
  }
  options: any = ''
  sortField: any
  sortOrder: any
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
    }
    let filters = this.keyword.length > 0 ? this.keyword : []
    let filterby = filters.join('|').replace(/currency/gi, '')
    this.options = {
      filter: filterby,
      value: this.playerFilter,
      startdate: '',
      enddate: '',
    }
  }

  getPlayerList() {
    this.setOptions()
    this.store.dispatch(
      new PlayerActions.PlayerList({
        limit: this.pageSize,
        page: this.pageIndex,
        options: this.options,
        sortColumn: this.sortField,
        sortType: this.sortOrder,
        programId: this.programId,
      }),
    )
    this.store.pipe(select(Reducers.getPlayerList)).subscribe(state => {
      setTimeout(() => {
        this.playerList = state.PlayerList.data
        this.filteredPlayerList = state.PlayerList.data
        this.pageTotal = state.PlayerList.total
      }, 25)
      // setTimeout(() => {
      //   this.filterPlayer()
      // }, 25)
    })

    // return this.playerService.getPlayerList(params).subscribe(res => {
    //   this.pageTotal = res.total
    //   res.data = res.data.filter(x => x.Status !== 'New Patron' && x.Status !== 'For Migration')
    //   res.data = res.data.map(v => {
    //     v.created = moment(v.created).format('YYYY-MM-DD hh:mm A')
    //     v.modified = moment(v.modified).format('YYYY-MM-DD hh:mm A')
    //     v.Status = v.Status == 'P' ? 'Pending' : v.Status == 'A' ? 'Active' : 'Deleted'
    //     return v
    //   })
    //   res.data = res.data.sort((a, b) => {
    //     return new Date(`${a.created}`).getTime() > new Date(`${b.created}`).getTime() ? -1 : 1
    //   })
    //   this.playerList = res.data
    //   this.filteredPlayerList = res.data
    // })
  }
  debouncer = setTimeout(() => {}, 300)
  filterPlayer() {
    clearTimeout(this.debouncer)
    this.debouncer = setTimeout(() => {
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
          this.keyword.length > 0
            ? this.keyword
            : ['cwapatronid', 'lastname', 'firstname', 'created', 'status'],
      }
      const lists = this.playerList
      const fuse = new Fuse(lists, options)

      this.filteredPlayerList = []
      this.filteredPlayerList = this.playerFilter
        ? fuse.search(this.playerFilter).map(item => {
            return item.item
          })
        : lists
      this.optionsFilter = options.keys.join('|')
      this.getPlayerList()
    }, 500)
  }
  onQueryParamsChange(params: NzTableQueryParams): void {
    // avoid calling the api until listOfColumn is set
    if (this.listOfColumn.length === 0) {
      return
    }
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField = sortField == null ? 'accountCreationDate' : sortField
    if (sortField != 'propertyId' && sortField != 'propertyName') {
      if (sortOrder == 'descend') {
        this.sortOrder = 'DESC'
      } else if (sortOrder == 'ascend') {
        this.sortOrder = 'ASC'
      } else {
        this.sortOrder = 'DESC'
      }
    }
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    let parameters = {
      ...params,
      value: this.playerFilter,
      filter: this.optionsFilter || [],
    }
    this.getPlayerList()
  }

  onPageIndexChange(pageIndex: number) {
    this.pageIndex = pageIndex
    this.getPlayerList()
  }
  onPageSizeChange(pageSize: number) {
    this.pageSize = pageSize
    this.pageIndex = 1
    this.getPlayerList()
  }
  doc_gen = ''
  updateDateTime() {
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY HH:mm:ss')
      .replace(/(-)/g, ' ')
  }

  JsonFields: any = []
  JsonData: any = ''
  filteredTable: any = []
  JsonTable: any
  loadingJson: boolean = false
  pdf_title: any = ''
  formattedDate: any
  JsonToCSV(title, pdf?) {
    this.setOptions()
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
    this.playerService
      .getPlayerList({
        data: {
          limit: this.pageTotal,
          page: 1,
          options: this.options,
          sortColumn: this.sortField,
          sortType: this.sortOrder,
          programId: this.programId,
        },
      })
      .subscribe(async (data: any) => {
        this.pageTotal = data.total
        this.JsonTable = data.data.map(v => {
          v.accountCreationDate =
            typeof v.accountCreationDate !== 'object' ? v.accountCreationDate : ''
          v.accountNumber = typeof v.accountNumber !== 'object' ? v.accountNumber : ''
          v.firstName = typeof v.firstName !== 'object' ? v.firstName : ''
          v.lastName = typeof v.lastName !== 'object' ? v.lastName : ''
          v.dob = v.dob.split(' ')[0]
          v.lastUpdatedBy = typeof v.lastUpdatedBy !== 'object' ? v.lastUpdatedBy : ''
          v.enrollmentStatus = typeof v.enrollmentStatus !== 'object' ? v.enrollmentStatus : ''
          v.status = v.status.toUpperCase()
          return v
        })
        this.JsonFields = this.listOfColumn.filter(a => {
          return a.upload == 1 || a.upload == 2
        })
        this.pdf_fields = this.JsonFields
        this.JsonFields = this.JsonFields.map(a => a.title)
        this.JsonData = ''
        this.JsonTable.forEach(element => {
          const row = [
            element.accountNumber,
            ...(this.isKD ? [] : [element.firstName, element.lastName, element.dob]),
            element.accountCreationDate,
            element.lastUpdatedBy,
            element.enrollmentStatus,
            element.status,
          ]

          this.JsonData += row.join(',') + '\n'
        })
        this.printCSV(title, pdf)
      })
  }
  upload(): void {
    this.csvData = []
    this.isVisible = true
  }
  printCSV(title, pdf?) {
    this.pdf_title = title
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10) // Format: YYYY-MM-DD
    this.updateDateTime()

    let date = this.dateRange
    let date_format = 'MMMM-DD-YYYY'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''
    const comma = ','

    var csvStr = ''
    csvStr += 'Version Number: ' + this.version + '\n'
    csvStr += 'Document Generated: ' + this.doc_gen + '\n'
    csvStr += '\n'
    csvStr += title + '\n\n'

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData

    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)
    this.pdf_data = this.JsonTable
    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = title + ' ' + this.version + ' ' + this.formattedDate + '.csv'
      hiddenElement.style.verticalAlign = 'sub'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.pdf_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; margin: 0.2in 0.5in 0.5in 0.5in; } }`
          document.head.appendChild(style)
          this.printService.print({
            printSectionId: 'pdfexport',
            printTitle: this.pdf_title + ' ' + this.version + ' ' + this.formattedDate,
            useExistingCss: true,
          })
        }
      }, 500)
    }
  }
  submitCSV(): void {
    this.pageUploadTotal = this.csvData.length
    this.isVisible = false
    this.isTableVisible = true
    let error = this.dataFromCSV.filter(x => !x.firstName || !x.lastName)
    let errordob = this.dataFromCSV.filter(x => !this.misc.formatDate(x.dob))

    if (errordob.length > 0) {
      this.errorDOB = true
    } else {
      this.errorDOB = false
    }
    if (error.length > 0) {
      this.errorValidation = true
    } else {
      this.errorValidation = false
    }
  }
  isConfirmExist = false
  uploadCSV(): void {
    for (let i = 0; i < this.dataFromCSV.length; i++) {
      if (!this.dataFromCSV[i].existing) {
        this.isConfirmationVisible = true
        return
      } else {
        this.yes()
        return
      }
    }
  }
  yes() {
    // let data = this.dataFromCSV.filter(a => a.existing)
    let list = this.dataFromCSV.map(l => {
      return {
        playerId: l.playerId,
        firstName: l.firstName,
        lastName: l.lastName,
        dob: l.dob,
        status: l.status = l.status
          ? l.status
              .split('')[0]
              .toUpperCase()
              .toString()
          : '',
      }
    })
    this.fileName = ''
    return this.playerService.bulkBanned({ list }).subscribe(
      async upload => {
        this.getPlayerList()
        this.isTableVisible = false
        this.isConfirmationVisible = false
        this.notification.success('Success', `${upload.message}`)
      },
      error => {
        this.isTableVisible = false
        this.isConfirmationVisible = false
        this.notification.error('Error', `${error.error.message}`)
      },
    )
  }
  insertbanned() {
    let data = this.dataFromCSV.filter(a => !a.existing)
    let list = data.map(l => {
      return {
        playerId: l.playerId,
        firstName: l.firstName,
        lastName: l.lastName,
        dob: l.dob,
        status: l.status = l.status
          ? l.status
              .split('')[0]
              .toUpperCase()
              .toString()
          : '',
      }
    })
    this.fileName = ''
    return this.playerService.insertbulkBanned(list).subscribe(
      async upload => {
        this.getPlayerList()
        this.isTableVisible = false
        this.isConfirmationVisible = false
        // this.notification.success('Success', `${upload.message}`)
        return this.yes()
      },
      error => {
        this.isTableVisible = false
        this.isConfirmationVisible = false
        // this.notification.error('Error', `${error.error.message}`)
        return this.yes()
      },
    )
  }
  handleCancel(): void {
    this.isVisible = false
    this.isTableVisible = false
    this.isConfirmationVisible = false
    this.uploadError = false
    this.fileName = ''
  }

  handleChange({ file, fileList }: NzUploadChangeParam): void {
    const status = file.status
    if (status !== 'uploading') {
    }
    if (status === 'done') {
      this.msg.success(`${file.name} file uploaded successfully.`)
    } else if (status === 'error') {
      this.msg.error(`${file.name} file upload failed.`)
    }
  }

  uploadError = false
  filesCount = 0
  requiredHeaders = ['Player ID', 'First Name', 'Last Name', 'DOB', 'Status']
  headerFields = ['playerId', 'firstName', 'lastName', 'dob', 'status']
  csvData = []
  pageUploadIndex = 1
  pageUploadSize = 10
  pageUploadTotal = 0
  isLoading = false
  errorFromApi = false
  dataFromCSV = []
  hasNonExistent = false
  fileName = ''

  getFiles(event) {
    this.isLoading = true
    let files = event.target.files
    this.csvData = []
    this.filesCount = files.length
    for (let i = 0; i < files.length; i++) {
      this.fileName = files[i].name
      let file = files[i]
      let isCSV = this.checkIfCSV(file)
      if (isCSV) {
        let fileReader = new FileReader()
        fileReader.onload = e => {
          let data = e.target.result.toString().split('\r\n')
          let header = data[0].split(',')

          let isHeaderSame = this.headerChecker(header)

          if (isHeaderSame) {
            for (let i = 1; i < data.length; i++) {
              let player = data[i].split(',')
              let csvData = {}
              for (let j = 0; j < this.headerFields.length; j++) {
                csvData[this.headerFields[j]] = player[j]
              }
              csvData['existing'] = false
              if (!this.containsObject(csvData, this.csvData)) this.csvData.push(csvData)
            }
          } else {
            this.uploadError = true
          }
          this.checkPatronExisting()
        }
        fileReader.readAsText(file)
      } else {
        this.isLoading = false
        return
      }
    }
  }

  checkPatronExisting() {
    this.csvData = this.csvData.map(a => {
      a.firstName = a.firstName != undefined || '' ? a.firstName : ''
      a.lastName = a.lastName != undefined || '' ? a.lastName : ''
      a.status = a.status != undefined || '' ? a.status : ''
      a.dob = a.dob != undefined || '' ? a.dob : ''
      return a
    })
    let list = this.csvData.filter(x => {
      return x.firstName != '' || x.lastName != '' || x.dob != '' || x.status != '' || x.existing
    })
    return this.playerService.getPatronExisting({ list }).subscribe(
      async existing => {
        this.dataFromCSV = existing.data.map((e, index) => {
          e.firstName = list[index].firstName
          e.lastName = list[index].lastName
          e.dob = list[index].dob
          e.status = list[index].status
          e.existing = e.existing == 'true' ? true : false
          e.isAlreadyBanned = e.isAlreadyBanned == 'true' ? true : false
          return e
        })
        this.dataFromCSV.sort((a, b) => (a.existing ? 1 : -1))

        this.isLoading = false
      },
      error => {
        this.errorFromApi = true
        this.isLoading = false
      },
    )
  }

  containsObject(obj, list) {
    let exist = false
    for (let x in list) {
      if (
        list[x].playerId == obj.playerId &&
        list[x].firstName == obj.firstName &&
        list[x].lastName == obj.lastName &&
        list[x].dob == obj.dob &&
        list[x].status == obj.status
      ) {
        exist = true
      }
    }

    if (exist) {
      return true
    } else {
      return false
    }
  }

  checkIfCSV(file) {
    if (file.type != 'text/csv') {
      this.uploadError = true
      return false
    }

    this.uploadError = false
    return true
  }

  headerChecker(header) {
    if (this.requiredHeaders.length != header.length) {
      return false
    }

    for (let i = 0; i < header.length; i++) {
      if (header[i] != this.requiredHeaders[i]) {
        return false
      }
    }

    return true
  }
  deleteFname
  deleteLname
  deleteDOB
  isDeleteConfirmModal(params: any) {
    this.isDeleteConfirm = true
    this.deleteFname = params.firstName
    this.deleteLname = params.lastName
    this.deleteDOB = params.dob
    let splitData = params.dob.split(' ')
    let finalData = splitData[0].split('/')
    let year = finalData[2]
    let month = finalData[0]
    let day = finalData[1]
    this.deleteDOB = year.slice(2) + '-' + month + '-' + day
  }
  deletePlayer() {
    let data = {
      firstName: this.deleteFname,
      lastName: this.deleteLname,
      dob: this.deleteDOB,
    }
    return this.playerService.deleteBannedPlayer(data).subscribe(
      async data => {
        this.getPlayerList()
        this.isDeleteConfirm = false
        this.notification.success('Success', `Player has been successfully removed from the list.`)
      },
      error => {
        this.isDeleteConfirm = false
        console.log(error.error.message)
        this.notification.error('Error', error.error.message)
        return this.getPlayerList()
      },
    )
  }
}

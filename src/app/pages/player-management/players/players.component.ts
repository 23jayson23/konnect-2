import { CurrencyPipe, DatePipe } from '@angular/common'
import { Permission } from 'src/app/services/permission/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { NzModalService } from 'ng-zorro-antd/modal'
import * as PlayerActions from 'src/app/store/player/actions'
import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
import { NzMessageService, NzTableQueryParams } from 'ng-zorro-antd'
import { playerService } from 'src/app/services/player'
import * as moment from 'moment'
import { ConfigService } from 'src/app/services/config.service'
import { MiscFunctions } from 'src/app/misc'
import { NzUploadChangeParam } from 'ng-zorro-antd/upload'

interface DataItem {
  playercardnumber: string
  lastname: string
  firstname: string
  modified: Date
  status: string
}

@Component({
  selector: 'app-players',
  templateUrl: './players.component.html',
  styleUrls: ['./players.component.scss'],
})
export class PlayersComponent implements OnInit {
  metadata
  optionsFilter: any
  isVisible = false
  isTableVisible = false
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

  ngOnInit(): void {
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
  }
  listOfColumn = [
    {
      title: 'Account Number',
      sortOrder: null,
      dataIndex: 'accountNumber',
      sortFn: (a, b) => a.accountNumber - b.accountNumber,
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'First Name',
      sortOrder: null,
      dataIndex: 'firstName',
      sortFn: (a, b) => a.firstName.localeCompare(b.firstName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Name',
      sortOrder: null,
      dataIndex: 'lastName',
      sortFn: (a, b) => a.lastName.localeCompare(b.lastName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Payment Options Available',
      sortOrder: null,
      dataIndex: 'paymentOptionsAvailable',
      sortFn: (a, b) => a.paymentOptionsAvailable.localeCompare(b.paymentOptionsAvailable),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Markertrax Limit',
      sortOrder: null,
      dataIndex: 'markertraxLimit',
      sortFn: (a, b) => a.markertraxLimit.localeCompare(b.markertraxLimit),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Account Creation Date',
      sortOrder: null,
      dataIndex: 'accountCreationDate',
      sortFn: (a, b) => a.accountCreationDate.localeCompare(b.accountCreationDate),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Transaction Date',
      sortOrder: null,
      dataIndex: 'lastTransactionDate',
      sortFn: (a, b) => a.lastTransactionDate.localeCompare(b.lastTransactionDate),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Status',
      sortOrder: null,
      dataIndex: 'status',
      sortFn: (a, b) => a.status.localeCompare(b.status),
      sortDirections: ['ascend', 'descend', null],
    },
  ]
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
    this.options = {
      filter: '',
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
      }),
    )
    this.store.pipe(select(Reducers.getPlayerList)).subscribe(state => {
      this.playerList = state.PlayerList
      this.filteredPlayerList = state.PlayerList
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
  filterPlayer() {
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
  }
  onQueryParamsChange(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.sortField =
      sortField && sortField != 'propertyId' && sortField != 'propertyName' ? sortField : ''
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
  JsonFields: any = []
  JsonData: any = ''
  JsonTable: any
  loadingJson: boolean = false
  JsonToCSV(title) {
    this.JsonFields = this.listOfColumn.map(a => {
      return a.title
    })
    this.JsonData = ''
    this.filteredPlayerList.forEach((element: any) => {
      this.JsonData +=
        element.CWA_PATRON_ID +
        ',' +
        element.FirstName +
        ',' +
        element.LastName +
        ',' +
        element.created +
        ',' +
        element.Status +
        '\n'
    })
    var csvStr = `${this.metadata.title},,,,,${moment(this.today).format('YYYY-MM-DD')}\n\n`
    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') {
      csvStr = csvStr.substring(0, csvStr.length - 1)
    }

    var hiddenElement = document.createElement('a')
    hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
    hiddenElement.target = '_blank'
    hiddenElement.download = title + '.csv'
    hiddenElement.click()
  }

  upload(): void {
    this.csvData = []
    this.isVisible = true
  }

  submitCSV(): void {
    this.isVisible = false
    this.isTableVisible = true
  }

  uploadCSV(): void {
    this.isConfirmationVisible = true
  }
  yes(): void {
    this.isTableVisible = false
    this.isConfirmationVisible = false
  }

  handleCancel(): void {
    this.isVisible = false
    this.isTableVisible = false
    this.isConfirmationVisible = false
  }

  handleChange({ file, fileList }: NzUploadChangeParam): void {
    const status = file.status
    if (status !== 'uploading') {
      console.log(file, fileList)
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

  getFiles(event) {
    let files = event.target.files
    this.csvData = []
    this.filesCount = files.length
    for (let i = 0; i < files.length; i++) {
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
              if (!this.containsObject(csvData, this.csvData)) this.csvData.push(csvData)
            }
          } else {
            this.uploadError = true
          }
        }
        fileReader.readAsText(file)
      } else {
        return
      }
    }
  }

  containsObject(obj, list) {
    let exist = false
    for (let x in list) {
      if (
        list[x].playerId == obj.playerId &&
        list[x].firstName == obj.firstName &&
        list[x].lastName == obj.lastName &&
        list[x].dob == obj.dob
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
}

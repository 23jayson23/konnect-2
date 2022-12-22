import { CurrencyPipe, DatePipe } from '@angular/common'
import { Permission } from 'src/app/services/permission/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { NzModalService } from 'ng-zorro-antd/modal'
import * as PlayerActions from 'src/app/store/player/actions'
import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
import { NzTableQueryParams } from 'ng-zorro-antd'
import { playerService } from 'src/app/services/player'
import * as moment from 'moment'
import { ConfigService } from 'src/app/services/config.service'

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
  constructor(
    private modal: NzModalService,
    private store: Store<any>,
    public permission: Permission,
    private playerService: playerService,
    public currencyPipe: CurrencyPipe,
    private config: ConfigService,
    public datePipe: DatePipe,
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
  statColors: any = []

  ngOnInit(): void {
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
  }
  listOfColumn = [
    {
      title: 'Player Card Number',
      sortOrder: null,
      dataIndex: 'cwapatronid',
      sortFn: (a, b) => a.cwapatronid - b.cwapatronid,
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'First Name',
      sortOrder: null,
      dataIndex: 'firstname',
      sortFn: (a, b) => a.firstname.localeCompare(b.firstname),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Name',
      sortOrder: null,
      dataIndex: 'lastname',
      sortFn: (a, b) => a.lastname.localeCompare(b.lastname),
      sortDirections: ['ascend', 'descend', null],
    },
    // {
    //   title: 'Line Accepted',
    //   sortOrder: null,
    //   dataIndex: 'LineAccepted',
    //   sortFn: (a, b) => a.LineAccepted - b.LineAccepted,
    //   sortDirections: ['ascend', 'descend', null],
    //   class: 'text-right',
    // },
    {
      title: 'Date Created',
      sortOrder: null,
      dataIndex: 'created',
      sortFn: (a, b) => a.created.localeCompare(b.created),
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

  getPlayerList(params) {
    // this.store.dispatch(new PlayerActions.PlayerList())
    // this.store.pipe(select(Reducers.getPlayerList)).subscribe(state => {
    //   this.playerList = []
    //   this.playerList = state.PlayerList

    //   setTimeout(() => {
    //     this.filterPlayer()
    //   }, 1000)
    // })
    return this.playerService.getPlayerList(params).subscribe(res => {
      this.pageTotal = res.total
      res.data = res.data.filter(x => x.Status !== 'New Patron' && x.Status !== 'For Migration')
      res.data = res.data.map(v => {
        v.created = moment(v.created).format('YYYY-MM-DD hh:mm A')
        v.modified = moment(v.modified).format('YYYY-MM-DD hh:mm A')
        v.Status = v.Status == 'P' ? 'Pending' : v.Status == 'A' ? 'Active' : 'Deleted'
        return v
      })
      res.data = res.data.sort((a, b) => {
        return new Date(`${a.created}`).getTime() > new Date(`${b.created}`).getTime() ? -1 : 1
      })
      this.playerList = res.data
      this.filteredPlayerList = res.data
    })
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
    this.getPlayerList({
      value: this.playerFilter,
      filter: this.optionsFilter,
    })
  }
  onQueryParamsChange(params: NzTableQueryParams): void {
    const { pageSize, pageIndex, sort, filter } = params
    const currentSort = sort.find(item => item.value !== null)
    const sortField = (currentSort && currentSort.key) || null
    const sortOrder = (currentSort && currentSort.value) || null
    this.pageSize = pageSize
    this.pageIndex = pageIndex
    let parameters = {
      ...params,
      value: this.playerFilter,
      filter: this.optionsFilter || [],
    }
    this.getPlayerList(parameters)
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
}

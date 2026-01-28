import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import { playerService } from 'src/app/services/player'
import * as Reducers from 'src/app/store/reducers'
import * as SettingsActions from 'src/app/store/settings/actions'

interface DataItem {
  playercardnumber: string
  lastname: string
  firstname: string
  modified: Date
  status: string
}

@Component({
  selector: 'cui-topbar-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class TopbarSearchComponent implements OnInit {
  @ViewChild('liveSearchInput') liveSearchInput: ElementRef

  showSearch: boolean = false
  searchText: string = ''
  playerFilter: any
  playerList: DataItem[] = []
  filteredPlayerList: DataItem[] = []
  pageOptions = []
  pageSize = 1000
  pageTotal = 0
  pageIndex = 1
  constructor(
    private store: Store<any>,
    private playerService: playerService,
    private router: Router,
  ) {
    document.addEventListener('keydown', this.handleKeyDown.bind(this), false)
    this.store.pipe(select(Reducers.getSettings)).subscribe(state => {
      this.showSearch = state.isLiveSearchVisible
    })
  }

  ngOnInit(): void {
    // console.log('Im in here')
    // this.getPlayerList({ data: this.searchText })
  }

  setVisible() {
    this.showSearch = true
    this.getPlayerList({ data: this.searchText })
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isLiveSearchVisible: true,
      }),
    )
    setTimeout(() => {
      this.liveSearchInput.nativeElement.focus()
    }, 100)
  }

  setHidden() {
    this.showSearch = false
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isLiveSearchVisible: false,
      }),
    )
  }

  handleKeyDown(event: any) {
    if (this.showSearch) {
      const key = event.keyCode.toString()
      if (key === '27') {
        this.setHidden()
      }
    }
  }
  options: any = ''
  getPlayerList(params) {
    params = {
      value: params.data,
      data: {
        options: {
          startdate: '',
          enddate: '',
          filter: 'ACCOUNT_NUMBER|FIRST_NAME|LAST_NAME',
        },
        sortColumn: 'accountCreationDate',
        sortType: 'DESC',
      },
    }
    return this.playerService.getPlayerList(params).subscribe(res => {
      this.pageTotal = res.total
      res.data = res.data.filter(x => x.Status !== 'New Patron' && x.Status !== 'For Migration')
      res.data = res.data.map(v => {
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

  debouncer = setTimeout(() => {}, 300)
  filterPlayer() {
    clearTimeout(this.debouncer)
    this.debouncer = setTimeout(() => {
      this.playerList = []
      if (this.playerList && this.playerList.length == 0) {
        this.getPlayerList({ data: this.searchText })
      }
      if (this.playerList) {
        const options = {
          tokenize: true,
          fieldNormWeight: 0,
          threshold: 0.0,
          location: 0,
          distance: 300,
          maxPatternLength: 32,
          minMatchCharLength: 1,
          ignoreLocation: true,
          keys: ['playerCardNumber', 'lastName', 'firstName', 'modified', 'status'],
        }
        const lists = this.playerList
        const fuse = new Fuse(lists, options)

        this.filteredPlayerList = []
        this.filteredPlayerList = this.searchText
          ? fuse.search(this.searchText).map(item => {
              return item.item
            })
          : lists
      }
    }, 300)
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
}

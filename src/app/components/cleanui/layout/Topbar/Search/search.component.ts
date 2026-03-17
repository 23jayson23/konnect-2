import { Component, ElementRef, OnInit, ViewChild } from '@angular/core'
import { Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import { playerService } from 'src/app/services/player'
import { userManagementService } from 'src/app/services/userManagement'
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
  standalone: false,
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
  modulesPerProgram: any[] = []

  constructor(
    private store: Store<any>,
    private playerService: playerService,
    private userManagementService: userManagementService,
    private router: Router,
  ) {
    document.addEventListener('keydown', this.handleKeyDown.bind(this), false)
    this.store.pipe(select(Reducers.getSettings)).subscribe((state) => {
      this.showSearch = state.isLiveSearchVisible
    })
  }

  ngOnInit(): void {
    this.loadModulesPerProgram()
  }

  private loadModulesPerProgram(): void {
    this.userManagementService.getModuleList().subscribe(
      (res) => {
        if (res.data && Array.isArray(res.data)) {
          this.modulesPerProgram = res.data
        }
      },
      (error) => {
        console.error('Error loading modules per program:', error)
      },
    )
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
    return this.playerService.getPlayerList(params).subscribe((res) => {
      this.pageTotal = res.total
      res.data = res.data.filter((x) => x.Status !== 'New Patron' && x.Status !== 'For Migration')
      res.data = res.data.map((v) => {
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
          ? fuse.search(this.searchText).map((item) => {
              return item.item
            })
          : lists
      }
    }, 300)
  }

  getCustomerDetailsUrl(customer: any): string[] {
    const programId = customer.programId || '1' // assume 1 if it doesnt exists, everything were assumed to be the case before we supported multi program / product
    const category = this.getCategoryByProgramId(programId)
    return [`/${category}/customers/profile`, customer.accountNumber]
  }

  private getCategoryByProgramId(programId: string): string {
    if (!this.modulesPerProgram || this.modulesPerProgram.length === 0) {
      return 'organization'
    }

    const program = this.modulesPerProgram.find((p) => p.programId === programId)
    if (!program) {
      return 'organization'
    }

    const categoryMap: Record<string, string> = {
      'Koin Direct': 'koin-direct',
      'Koin Pay': 'koin-life',
      'Koin Life': 'koin-life',
    }

    return categoryMap[program.programName] || 'organization'
  }
}

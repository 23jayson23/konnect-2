import { Router } from '@angular/router'
import { reportService } from 'src/app/services/report'
import { Permission } from 'src/app/services/permission/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
// import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { NzModalService } from 'ng-zorro-antd/modal'
// import * as ReportActions from 'src/app/store/report/actions'
// import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
// import * as moment from 'moment'
// import { CompassOutline } from '@ant-design/icons-angular/icons'
import { DatePipe, CurrencyPipe } from '@angular/common'
import { IReportConfigs, reportConfig } from './reports-config'
import { ReportDate } from 'src/app/services/date.service'
// import session from 'store'

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {
  listType: any = 'grid'
  filteredTable: any = []
  reportLists: IReportConfigs[] = reportConfig
  keyword: any
  constructor(
    private router: Router,
    private modal: NzModalService,
    private store: Store<any>,
    public currencyPipe: CurrencyPipe,
    public permission: Permission,
    private report: reportService,
    private reportDate: ReportDate,
  ) {}

  ngOnInit() {
    this.filteredTable = this.sortList(this.reportLists)
    this.reportDate.getTime('GamingDay')
  }

  sortList(list) {
    return list.sort((a, b) => {
      let x = a.name.toLowerCase()
      let y = b.name.toLowerCase()

      if (x < y) return -1
      if (x > y) return 1
      return 0
    })
  }

  setTab(id?) {
    this.router.navigate(['/reports/dynamic-table', id])
  }
  filterList() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        ignoreLocation: true,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: ['name'],
      }

      const lists = this.reportLists
      const fuse = new Fuse(lists, options)
      this.filteredTable = lists
      this.filteredTable = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists
    } else {
      this.filteredTable = this.reportLists
    }
  }
}

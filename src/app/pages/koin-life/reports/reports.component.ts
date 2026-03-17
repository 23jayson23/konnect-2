import { CurrencyPipe } from '@angular/common'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { Store } from '@ngrx/store'
import Fuse from 'fuse.js'
import { NzModalService } from 'ng-zorro-antd/modal'
import { ReportDate } from 'src/app/services/date.service'
import { Permission } from 'src/app/services/permission/index'
import { reportService } from 'src/app/services/report'
import { IReportConfigs, reportConfig } from './reports-config'

@Component({
  standalone: false,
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
    this.router.navigate(['/koin-life/reports/dynamic-table', id])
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
        ? fuse.search(this.keyword).map((item) => {
            return item.item
          })
        : lists
    } else {
      this.filteredTable = this.reportLists
    }
  }
}

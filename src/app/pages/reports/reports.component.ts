import { Router } from '@angular/router'
import { reportService } from 'src/app/services/report'
import { getReportFeeActivity } from './../../store/report/reducers'
import { Permission } from 'src/app/services/permission/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { NzModalService } from 'ng-zorro-antd/modal'
import * as ReportActions from 'src/app/store/report/actions'
import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
import * as moment from 'moment'
import { CompassOutline } from '@ant-design/icons-angular/icons'
import { DatePipe, CurrencyPipe } from '@angular/common'
import session from 'store'

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {
  listType: any = 'grid'
  filteredTable: any = []
  reportLists: any = [
    {
      name: 'Wagering Balance Summary Report (Overall)',
      key: '1',
      code: '',
    },
    {
      name: 'Wagering Detailed Report',
      key: '2',
      code: '',
    },
    {
      name: 'Wagering Balance Summary Report (Per Account)',
      key: '3',
      code: '',
    },
    {
      name: 'Patron / Player Account Summary & Details Reports',
      key: '4',
      code: '',
    },
    {
      name: 'Liability Report',
      key: '5',
      code: '',
    },
    {
      name: 'Cashier Summary and Detail Reports',
      key: '6',
      code: '',
    },
    {
      name: 'System Alteration Report/Log',
      key: '7',
      code: '',
    },
    {
      name: 'Wagering Account Transfer Detail Report (Gaming Area)',
      key: '8',
      code: '',
    },
    {
      name: 'Wagering Account Transfer Summary Report (Gaming Area)',
      key: '9',
      code: '',
    },
    {
      name: 'Wagering Account Transfer Summary Report (Overall)',
      key: '10',
      code: '',
    },
    {
      name: 'User Access Logs',
      key: '11',
      code: '',
    },
  ]
  keyword: any
  constructor(
    private router: Router,
    private modal: NzModalService,
    private store: Store<any>,
    public currencyPipe: CurrencyPipe,
    public permission: Permission,
    private report: reportService,
  ) {}

  ngOnInit() {
    this.filteredTable = this.reportLists
  }

  setTab(id?) {
    this.router.navigate(['/reports/report-table', id])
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

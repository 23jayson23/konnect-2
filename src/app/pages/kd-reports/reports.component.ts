import { Router } from '@angular/router'
import { reportService } from 'src/app/services/report'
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
export class KDReportsComponent implements OnInit {
  listType: any = 'grid'
  filteredTable: any = []
  reportLists: any = [
    {
      name: 'Wagering Balance Summary Report (Overall)',
      key: '1',
      code: 'wbs_overall',
    },
    {
      name: 'Wagering Balance Detailed Report (Per Account)',
      key: '2',
      code: 'wdr',
    },
    {
      name: 'Wagering Balance Summary Report (Per Account)',
      key: '3',
      code: 'wbs_account',
    },
    {
      name: 'Patron / Player Account Summary Report',
      key: '4',
      code: 'pas',
    },
    {
      name: 'Patron / Player Account Detailed Report',
      key: '5',
      code: 'pad',
    },
    {
      name: 'Liability Report (Old report)',
      key: '6',
      code: 'liability_old',
    },
    {
      name: 'Cashier Detail Reports',
      key: '7',
      code: 'csd',
    },
    {
      name: 'System Alteration Report/Log',
      key: '8',
      code: 'system_alteration_report|sa',
    },
    {
      name: 'Wagering Account Transfer Detail Report (Gaming Area)',
      key: '9',
      code: 'watd_gaming',
    },
    {
      name: 'Wagering Account Transfer Summary Report (Gaming Area)',
      key: '10',
      code: 'wats_gaming',
    },
    {
      name: 'Wagering Account Transfer Summary Report (Overall)',
      key: '11',
      code: 'wats_overall',
    },
    {
      name: 'User Access Logs',
      key: '12',
      code: 'ua',
    },
    {
      name: 'Exception Report/Log',
      key: '13',
      code: 'er',
    },
    {
      name: 'Player Activity Report',
      key: '14',
      code: 'player_activity',
    },
    {
      name: 'Liability Report',
      key: '15',
      code: 'liability',
    },
    {
      name: 'WAT-In Recon Report',
      key: '16',
      code: 'wat_in_recon',
    },
    {
      name: 'WAT-Out Recon Report',
      key: '17',
      code: 'wat_out_recon',
    },
    {
      name: 'Failed Transactions Report',
      key: '18',
      code: 'failed_transactions',
    },
    {
      name: 'System Errors and Exception',
      key: '19',
      code: 'system_errors',
    },
    {
      name: 'Audit Trail Report',
      key: '20',
      code: 'ATR',
    },
    {
      name: 'Cashless Month End Recon Report',
      key: '21',
      code: 'CME',
    },
    {
      name: 'Cashier Transaction Report',
      key: '22',
      code: 'CTR',
    },
    {
      name: 'Cashier Summary Report',
      key: '23',
      code: 'CSR',
    },
    {
      name: 'Limit Activity Report',
      key: '24',
      code: 'limit_activity',
    },
    {
      name: 'Player Status Change Report',
      key: '25',
      code: 'player_status_change_report',
    },
    {
      name: 'Player Session Report',
      key: '26',
      code: 'psr',
    },
    {
      name: 'Exceeded Daily Transfer Report',
      key: '27',
      code: 'exceeded_daily_transfer_report',
    },
    {
      name: 'Cashier Adjustment Report',
      key: '28',
      code: 'CAR',
    },
    {
      name: 'Transaction Activity Report',
      key: '29',
      code: 'transaction_activity_report',
    },
    {
      name: 'Fee Report',
      key: '30',
      code: 'fee_report',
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
    this.filteredTable = this.sortList(this.reportLists)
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

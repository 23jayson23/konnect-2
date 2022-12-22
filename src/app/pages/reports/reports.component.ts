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
      name: 'Customer Activity',
      key: '1',
      code: 'report_player_activity',
    },
    {
      name: 'Line Activity',
      key: '2',
      code: 'report_limit_activity',
    },
    {
      name: 'Payments',
      key: '3',
      code: 'report_payment',
    },
    {
      name: 'MTX Enable-Disable',
      key: '8',
      code: 'cwa_enable_disable',
    },
    {
      name: 'Player Fees',
      key: '4',
      code: 'report_player_fee',
    },
    {
      name: 'Aging Report',
      key: '7',
      code: 'aging_report',
    },
    {
      name: 'Operator Fees',
      key: '5',
      code: 'report_operator_fee',
    },
    {
      name: 'Limit Adjustment',
      key: '9',
      code: 'limit_adjustment',
    },
    {
      name: 'Patron MTX Detail Report',
      key: '10',
      code: 'patron_cwa_detail_rpt',
    },
    {
      name: 'Activity Summary',
      key: '11',
      code: 'activity_summary',
    },
    {
      name: 'History Report',
      key: '12',
      code: 'history_rpt',
    },
    {
      name: 'Fee Report',
      key: '13',
      code: 'cwa_fee',
    },
    {
      name: 'MTX Liability Report',
      key: '14',
      code: 'cwa_liability_rpt',
    },
    {
      name: 'MTX Detail Report',
      key: '15',
      code: 'cwa_detail_rpt',
    },
    {
      name: 'Cashier MTX Adjustment',
      key: '16',
      code: 'cwa_adjustment',
    },
    {
      name: 'MT Summary Report',
      key: '17',
      code: 'cwa_summary',
    },
    {
      name: 'Underwriting Report',
      key: '18',
      code: 'underwriting_rpt',
    },
    {
      name: 'Program  Management Fees',
      key: '19',
      code: 'pmf',
    },
    {
      name: 'Gross Gaming Revenue Report',
      key: '20',
      code: 'ggr',
    },
    {
      name: 'Player Summary Report',
      key: '21',
      code: 'psr',
    },
    {
      name: 'Report Settlement',
      key: '22',
      code: 'report_settlement',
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

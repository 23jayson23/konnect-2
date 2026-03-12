import { userManagementService } from 'src/app/services/userManagement/index'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'
import * as UserManagementActions from 'src/app/store/userManagement/actions'
import * as Reducers from 'src/app/store/reducers'
import Fuse from 'fuse.js'
import { Router, ActivatedRoute } from '@angular/router'
import { Permission } from 'src/app/services/permission'
import * as moment from 'moment'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { MiscFunctions } from 'src/app/misc/index'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { ConfigService } from 'src/app/services/config.service'
import { PrintService } from 'src/app/services/print.service'
import { reportService } from 'src/app/services/report'
interface DataItem {
  employeeid: string
  Name: string
  Description: string
  Actor: string
  ActionDate: string
}
@Component({
  selector: 'app-activity-history',
  templateUrl: './activity-history.component.html',
  styleUrls: ['./activity-history.component.scss'],
})
export class ActivityHistoryComponent implements OnInit {
  eventLogList: DataItem[] = []
  filteredEventLogList: DataItem[] = []
  eventFilter: any
  activityList = []
  filterBy: [] = []
  search: any
  username: any
  selected_day: any = ''
  userfname: any
  useriname: any
  downloading: boolean = false
  JsonFields: any = []
  JsonData: any
  JsonTable: any
  loadingJson: boolean = false
  dateRange: any = [Date, Date]
  today = new Date()
  filteredTable: any = []
  version: any = `${this.config.getProgramVersion()}${
    this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
      ? ''
      : this.config.getVersion()
  }`
  report_title: any = ''
  report_fields: any = []
  report_data: any = []
  report_total: any = []
  dateHeader: any = ''
  tot_arr = [
    {
      code: 'CurrentDate',
      name: 'Current Day',
    },
    {
      code: 'MonthToDate',
      name: 'Month To Date',
    },
    {
      code: 'YearToDate',
      name: 'Year To Date',
    },
    {
      code: 'PrevYearToDate',
      name: 'Previous Year To Date',
    },
    {
      code: 'GrandTotal',
      name: 'Grand Total',
    },
  ]
  activityCols = [
    {
      title: 'Code',
      dataIndex: 'code',
      sortFn: (a, b) => a.code.localeCompare(b.code),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      sortFn: (a, b) => a.description.localeCompare(b.description),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      sortFn: (a, b) => a.category.localeCompare(b.category),
    },
    {
      title: 'Processed By',
      dataIndex: 'processedBy',
      sortFn: (a, b) => a.processedBy.localeCompare(b.processedBy),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'transactionDate',
      sortFn: (a, b) => a.transactionDate.localeCompare(b.transactionDate),
    },
    {
      title: 'IP Address',
      dataIndex: 'ip',
      sortFn: (a, b) => a.ip.localeCompare(b.ip),
    },
  ]
  id: any = ''
  constructor(
    private modal: NzModalService,
    private store: Store<any>,
    public permission: Permission,
    private fb: FormBuilder,
    private userManagementService: userManagementService,
    private activatedRoute: ActivatedRoute,
    public misc: MiscFunctions,
    private notification: NzNotificationService,
    public config: ConfigService,
    private report: reportService,
    private printService: PrintService,
  ) {
    this.getVersion()
  }

  ngOnInit(): void {
    this.dateRange = []
    this.store.dispatch(new UserManagementActions.Reset())
    this.activatedRoute.params.subscribe(params => {
      this.id = params.id
      this.getEventLogList(params.id)
    })
    this.getVersion()
  }
  getVersion() {
    this.version = `${this.config.getProgramVersion()}${
      this.config.getConfig().program == 'ardent' || this.config.getConfig().program == 'ardent-bmm'
        ? ''
        : this.config.getVersion()
    }`
    return
    // return this.report.releaseVersion().subscribe(async (data: any) => {
    //   this.version = data.data[0].BUILD
    // })
  }

  onCalendarChange(result: Array<Date | null>): void {}
  getEventLogList(id) {
    this.store.dispatch(new UserManagementActions.EventLogList(id))
    this.store.pipe(select(Reducers.getEventLogList)).subscribe(state => {
      if (state.EventLog) {
        this.eventLogList = state.EventLog.userActivityLog
        this.filteredEventLogList = this.eventLogList
        let fullName = state.EventLog.firstName + ' ' + state.EventLog.lastName
        this.username = state.EventLog.username
        this.useriname = state.EventLog.firstName[0] + ' ' + state.EventLog.lastName[0]
        this.userfname = fullName
      }
    })
  }
  filterEventLog() {
    if (this.eventFilter !== '') {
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
          this.filterBy.length > 0
            ? this.filterBy
            : ['code', 'description', 'processedBy', 'category', 'ip', 'transactionDate'],
      }
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.eventLogList)
      } else {
        this.filteredEventLogList = this.eventLogList
      }
      const lists = this.filteredEventLogList
      const fuse = new Fuse(lists, options)
      this.filteredEventLogList = this.eventFilter
        ? fuse.search(this.eventFilter).map(item => {
            return item.item
          })
        : lists
      this.filteredTable = this.filteredEventLogList
    } else {
      this.getEventLogList(this.id)
      if (this.dateRange.length > 0) {
        this.onChange(this.dateRange, this.eventLogList)
      }
    }
  }

  onChange(result: Date[], table): void {
    let start = '',
      end = ''
    let date = this.dateRange
    let date_format = 'YYYY-MM-DD'

    // const start = moment(result[0]).format(date_format)
    // const end = moment(result[1]).format(date_format)
    start = this.misc.defaultReportStartDate
    end = this.misc.defaultReportEndDate

    if (date[0] && date[1]) {
      start = moment(date[0]).format(date_format)
      end = moment(date[1]).format(date_format)
      this.selected_day = start + ';' + end
    }

    let field = 'transactionDate'
    this.filteredTable =
      result.length > 0
        ? table.filter(a => {
            return (
              moment(a[field]).format(date_format) >= moment(start).format(date_format) &&
              moment(a[field]).format(date_format) <= moment(end).format(date_format)
            )
          })
        : table
    if (result.length == 0) {
      this.getEventLogList(this.id) // to reset to original data
    }
    this.filteredEventLogList = this.filteredTable
  }

  formattedDate: any
  JsonToCSV(title, pdf?) {
    var currentDate = new Date()
    this.formattedDate = currentDate.toISOString().slice(0, 10) // Format: YYYY-MM-DD

    this.downloading = false
    this.JsonFields = this.activityCols.map(a => {
      return a.title
    })
    this.JsonData = ''
    this.filteredEventLogList.forEach(element => {
      this.JsonData += this.activityCols.map(a => {
        return element[a.dataIndex] ? element[a.dataIndex].replace(/\n/gm, ' ') : ''
      })
      this.JsonData += '\n'
    })
    this.JsonTable = this.filteredEventLogList
    this.printCSV(title, pdf)

    this.report_title = title
  }
  doc_gen = ''
  updateDateTime() {
    this.doc_gen = moment()
      .format('MMMM-DD-YYYY HH:mm:ss')
      .replace(/(-)/g, ' ')
  }
  period = ''
  printCSV(title, pdf?) {
    this.updateDateTime()
    let date = this.dateRange
    let date_format = 'MMMM-DD-YYYY'
    const start = date[0] ? moment(date[0]).format(date_format) : ''
    const end = date[1] ? moment(date[1]).format(date_format) : ''
    const comma = ','
    let splitDays = this.selected_day.split(';')
    this.period =
      splitDays.length == 1 && splitDays[0]
        ? moment(splitDays)
            .format(date_format)
            .replace(/(-)/g, ' ')
        : start && end
        ? moment(splitDays[0])
            .format(date_format)
            .replace(/(-)/g, ' ') +
          ' - ' +
          moment(splitDays[1])
            .format(date_format)
            .replace(/(-)/g, ' ')
        : ''
    var csvStr = ''
    csvStr += 'Version Number: ' + this.version + '\n'
    csvStr += this.period ? 'Date/Time Period: ' + this.period + '\n' : ''
    csvStr += 'Document Generated: ' + this.doc_gen + '\n'
    csvStr += '\n'
    csvStr += title + '\n\n'

    csvStr += this.JsonFields.join(',') + '\n'
    csvStr += this.JsonData
    if (csvStr != '') csvStr = csvStr.substring(0, csvStr.length - 1)

    this.report_data = this.JsonTable
    if (!pdf) {
      var hiddenElement = document.createElement('a')
      hiddenElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvStr)
      hiddenElement.target = '_blank'
      hiddenElement.download = title + ' ' + this.version + ' ' + this.formattedDate + '.csv'
      hiddenElement.click()
    } else {
      setTimeout(() => {
        if (this.report_data) {
          const style = document.createElement('style')
          style.innerHTML = `@media print { @page { size: landscape; } }`
          document.head.appendChild(style)
          this.printService.print({
            printSectionId: 'reportpdf',
            printTitle: this.report_title + ' - ' + this.version + ' - ' + this.formattedDate,
            useExistingCss: true,
          })
        }
      }, 500)
    }
  }
}

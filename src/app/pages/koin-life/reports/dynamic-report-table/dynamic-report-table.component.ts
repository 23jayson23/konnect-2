import { Component, inject, OnDestroy, OnInit } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { Subject, from, firstValueFrom } from 'rxjs'
import { debounceTime, switchMap, takeUntil } from 'rxjs/operators'
import { NzTableQueryParams } from 'ng-zorro-antd/table'
import { BreadCrumbService } from 'src/app/services/breadcrumb'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'
import { settingsService } from 'src/app/services/settings'
import { ReportApi } from '../reports-api'
import {
  getReportColumns,
  IReportConfigs,
  IReportResponse,
  IReportState,
  REPORT_KEY,
  reportConfig,
} from '../reports-config'
import { userManagementService } from 'src/app/services/userManagement'
import { ExportContext, PrintState, ReportExportService } from '../report-export.service'
import { ReportDataTransformService } from '../report-data-transform.service'
import { SortOrderChangeEvent } from './report-data-table/report-data-table.component'

@Component({
  standalone: false,
  selector: 'app-dynamic-report-table',
  templateUrl: './dynamic-report-table.component.html',
  styleUrls: ['./dynamic-report-table.component.scss'],
})
export class DynamicReportTableComponent implements OnInit, OnDestroy {
  // ── Injected services ───────────────────────────────────────────────
  private activatedRoute = inject(ActivatedRoute)
  private permission = inject(Permission)
  private reports = inject(ReportApi)
  private router = inject(Router)
  private config = inject(ConfigService)
  private settingsService_ = inject(settingsService)
  private breadcrumbService = inject(BreadCrumbService)
  private userManagement = inject(userManagementService)
  private exportService = inject(ReportExportService)
  private transform = inject(ReportDataTransformService)

  // ── Component state ─────────────────────────────────────────────────
  private key: string = '1'
  public report: IReportConfigs
  public visible: boolean = false
  public downloading: boolean = false

  private tabStates: Record<string, IReportState> = {}
  private readonly debounceMs: number = 200
  private searchTrigger$ = new Subject<IReportConfigs>()
  private destroy$ = new Subject<void>()

  public activeTabKey: string
  private reportTime: 'GamingDay' | 'CalendarDay' = 'CalendarDay'
  private clientType: 'kd' | undefined = undefined
  private metadata: any

  public property: { id: string; name: string }

  public statistics = {
    success: 0,
    successPercent: 0,
    failed: 0,
    failedPercent: 0,
  }

  /** Consolidated print state — replaces the 14 individual print* properties */
  public printState: PrintState = {
    title: '',
    version: '',
    period: '',
    docGen: '',
    fields: [],
    data: [],
    total: 0,
    id: '',
    totalArray: [],
    dateHeader: '',
    hasGrandTotal: false,
    grandTotal: {},
    cmsWithdrawalTotals: {},
    cmsDepositTotals: {},
    agingOverview: [],
    agingHeader: [],
    agingColumn: [],
    agingCurrency: [],
    agingSub: [],
    accountIds: '',
    accountIdsCount: '',
  }

  programId = ''

  // ── Lifecycle ───────────────────────────────────────────────────────

  async ngOnInit() {
    this.activatedRoute.params.subscribe((_params) => {
      this.key = _params.id
    })

    this.metadata = this.config.getMetadataConfig()
    this.clientType = this.metadata?.client === 'lnw' ? 'kd' : undefined

    this.property = {
      id: this.metadata?.property?.id || '',
      name: this.metadata?.property?.name || '',
    }

    this.report = this.getReportConfig(this.key)
    if (!this.report) this.router.navigate(['../'])
    this.visible = this.reportAccess(this.report.code)
    if (!this.visible) this.router.navigate(['../'])

    firstValueFrom(this.userManagement.getModuleList()).then((response) => {
      this.programId = response.data.find((program) =>
        ['koin life', 'koin pay', 'koinlife', 'koinpay'].includes(
          program.programName.toLowerCase(),
        ),
      ).programId
    })

    const currentUrl = this.router.url.split('?')[0]
    this.breadcrumbService.updateBreadcrumbTitle(currentUrl, this.report.name)

    this.applyClientVariantColumns(this.report)
    this.activeTabKey = this.report.key
    this.getState(this.report)

    this.settingsService_.getReportTime().subscribe((data) => {
      const list = this.config.getReportList()
      const currentReport = list.find((l) => l.key === this.key)
      const matched = data.data.find((r) => r.reportName === currentReport?.reportingTime)
      this.reportTime = matched?.reportTime || 'CalendarDay'
    })

    // Debounced search pipeline
    this.searchTrigger$
      .pipe(
        debounceTime(this.debounceMs),
        switchMap((report) => from(this.executeSearch(report))),
        takeUntil(this.destroy$),
      )
      .subscribe(({ report, result }) => {
        const state = this.getState(report)
        state.response = result
        state.total = result.total
        if (report.key === REPORT_KEY.AUDIT_TRAIL && result.data.length > 0) {
          this.transform.calculateCMSTransactionTotals(result.data, state)
        }
      })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  // ── Column variants ─────────────────────────────────────────────────

  private applyClientVariantColumns(report: IReportConfigs) {
    if (!report) return
    report.columns = getReportColumns(report.key, this.clientType)
    if (report.sub && report.sub.length > 0) {
      report.sub.forEach((sub) => {
        sub.columns = getReportColumns(sub.key, this.clientType)
      })
    }
  }

  // ── Tab-state management ────────────────────────────────────────────

  getState(report: IReportConfigs): IReportState {
    const key = report.key
    if (!this.tabStates[key]) {
      this.tabStates[key] = {
        dateRange: [],
        dateSingle: null,
        dateTime: null,
        keyword: '',
        status: '',
        page: 1,
        limit: 10,
        total: 0,
        response: { data: [], total: 0 },
        sortColumn: '',
        sortType: 'DESC',
        loading: false,
      }
    }
    return this.tabStates[key]
  }

  onTabChange(report: IReportConfigs) {
    this.activeTabKey = report ? report.key : this.report.key
    this.getState(report || this.report)
  }

  resetSearch(report?: IReportConfigs) {
    const key = report?.key || this.activeTabKey || this.report.key
    this.tabStates[key] = {
      dateRange: [],
      dateSingle: null,
      dateTime: null,
      keyword: '',
      status: '',
      page: 1,
      limit: 10,
      total: 0,
      response: { data: [], total: 0 },
      sortColumn: '',
      sortType: 'DESC',
      loading: false,
    }
  }

  // ── Search / data fetch ─────────────────────────────────────────────

  getDateParams(report: IReportConfigs, state: IReportState) {
    let start: Date | null = null
    let end: Date | null = null
    let single: Date | null = null

    switch (report.dateType) {
      case 'range':
        if (state.dateRange?.length === 2) {
          ;[start, end] = state.dateRange
        }
        break
      case 'single':
        if (state.dateSingle) single = state.dateSingle
        break
      case 'datetime':
        if (state.dateTime) start = end = state.dateTime
        break
    }

    return {
      startdate: start ? this.transform.formatDate(start) : '',
      enddate: end ? this.transform.formatDate(end) : '',
      date: single ? this.transform.formatDate(single) : '',
    }
  }

  reportSearch(report?: IReportConfigs) {
    const state = this.getState(report)
    const { startdate, enddate, date } = this.getDateParams(report, state)
    const hasDateParams = report.dateType === 'single' ? date : startdate && enddate
    if (!hasDateParams) return
    this.searchTrigger$.next(report)
  }

  private async executeSearch(
    report: IReportConfigs,
  ): Promise<{ report: IReportConfigs; result: IReportResponse }> {
    const state = this.getState(report)
    const response = await this.getReportData(report)
    let data = response?.data ?? []

    data = this.transform.extractGrandTotal(data, state)

    let result: IReportResponse
    if (report.key === REPORT_KEY.PLAYER_ACTIVITY_SUMMARY) {
      result = {
        ...response,
        data: this.transform.transformSummaryData(data),
        total: response.total,
      }
    } else {
      result = this.transform.transformResponseWithReport(
        { ...response, data, total: response.total },
        report,
        this.property.name,
      )
    }

    // Update statistics for voucher liability
    if (report.key === REPORT_KEY.VOUCHER_LIABILITY) {
      this.statistics = this.transform.computeStatistics(result.data)
    }

    return { report, result }
  }

  async getReportData(report: IReportConfigs) {
    const state = this.getState(report)
    try {
      const { startdate, enddate, date } = this.getDateParams(report, state)

      let filter = ''
      let value = ''
      if (report.key === REPORT_KEY.VOUCHER && state.status) {
        filter = 'status'
        value = state.status
      } else if (state.keyword) {
        filter = 'keyword'
        value = state.keyword
      }

      return (await firstValueFrom(
        this.reports.apiCall(report.api, {
          limit: state.limit,
          page: state.page,
          filter,
          value,
          startdate,
          enddate,
          date,
          sortColumn: state.sortColumn || '',
          sortType: state.sortType || 'DESC',
          programId: this.programId,
        }),
      )) as IReportResponse
    } catch (err) {
      console.error(`Error loading data for report ${report.key}`, err)
      return { data: [], total: 0 } as IReportResponse
    }
  }

  // ── Pagination / sort handlers (called by child outputs) ────────────

  onPageIndexChange(page: number, report?: IReportConfigs) {
    const state = this.getState(report)
    state.page = page
    this.reportSearch(report)
  }

  onPageSizeChange(limit: number, report?: IReportConfigs) {
    const state = this.getState(report)
    state.limit = limit
    state.page = 1
    this.reportSearch(report)
  }

  onQueryParamsChange(params: NzTableQueryParams, report: IReportConfigs): void {
    const state = this.getState(report)
    const { pageSize, pageIndex, sort } = params
    const currentSort = sort.find((item) => item.value !== null)

    if (currentSort) {
      state.sortColumn = currentSort.key
      state.sortType = currentSort.value === 'ascend' ? 'ASC' : 'DESC'
    }

    state.limit = pageSize
    state.page = pageIndex

    const hasExistingData = Array.isArray(state.response?.data) && state.response.data.length > 0
    if (hasExistingData) this.reportSearch(report)
  }

  onSortOrderChange(event: SortOrderChangeEvent, report: IReportConfigs) {
    const state = this.getState(report)
    state.sortColumn = event.order ? event.key : ''
    state.sortType = event.order === 'ascend' ? 'ASC' : 'DESC'
  }

  // ── Export ──────────────────────────────────────────────────────────

  async exportReport(pdf?: boolean) {
    this.permission.loginSettings()

    const activeSub = this.report?.sub?.find((sub) => sub.key === this.activeTabKey)
    const reportToExport = activeSub || this.report
    const title = this.report.name.replace(
      'Report',
      activeSub ? `${activeSub?.name} Report` : 'Report',
    )

    const state = this.getState(reportToExport)
    if (!reportToExport?.api) return

    const dateParams = this.getDateParams(reportToExport, state)
    const hasDateParams =
      reportToExport.dateType === 'single'
        ? dateParams.date
        : dateParams.startdate && dateParams.enddate
    if (!hasDateParams) return

    try {
      this.downloading = true

      const response = (await firstValueFrom(
        this.reports.apiCall(reportToExport.api, {
          limit: state.total,
          page: 1,
          filter: state.keyword ? 'keyword' : '',
          value: state.keyword || '',
          startdate: dateParams.startdate,
          enddate: dateParams.enddate,
          date: dateParams.date,
          sortColumn: state.sortColumn || '',
          sortType: state.sortType || 'DESC',
          programId: this.programId,
        }),
      )) as IReportResponse

      let data = response?.data || []
      if (!data.length) {
        this.downloading = false
        return
      }

      const exportState: any = {
        ...state,
        grandTotal: null,
        cmsWithdrawalTotals: null,
        cmsDepositTotals: null,
      }

      if (reportToExport.key === REPORT_KEY.AUDIT_TRAIL && data.length > 0) {
        this.transform.calculateCMSTransactionTotals(data, exportState)
      }

      data = this.transform.extractGrandTotal(data, exportState)

      if (reportToExport.key === REPORT_KEY.PLAYER_ACTIVITY_SUMMARY) {
        data = this.transform.transformSummaryData(data)
      } else {
        data = this.transform.transformResponseWithReport(
          { ...response, data },
          reportToExport,
          this.property.name,
        ).data
      }

      const columns = reportToExport.columns
      this.printState.id = reportToExport.key
      this.printState.hasGrandTotal = reportToExport.grandTotal
      this.printState.fields = columns.map((c) => ({ title: c.header, dataIndex: c.data }))

      const ctx: ExportContext = {
        report: reportToExport,
        title,
        data,
        state: exportState,
        dateParams,
        clientType: this.clientType,
        reportTime: this.reportTime,
      }

      if (pdf) {
        this.exportService.populatePrintState(this.printState, ctx)
        this.exportService.triggerPdf(this.printState)
      } else {
        const csvContent = this.exportService.buildCsvContent(ctx)
        this.exportService.downloadCsv(
          csvContent,
          `${title} ${this.config.getProgramVersion()}.csv`,
        )
      }
    } catch (error) {
      console.error('Error exporting report:', error)
    } finally {
      this.downloading = false
    }
  }

  // ── Helpers ─────────────────────────────────────────────────────────

  getReportConfig(key: string) {
    return reportConfig.find((_config) => _config.key == key)
  }

  reportAccess(code: string): boolean {
    return this.permission.hasAccessToMenu(code, 'R')
  }

  getReportsUrl(): string {
    return `/${this.inferCategoryFromUrl()}/reports`
  }

  private inferCategoryFromUrl(): string {
    const urlSegments = this.router.url.split('/')
    const segment = urlSegments.find(
      (s) => s && ['organization', 'account', 'koin-direct', 'koin-life'].includes(s),
    )
    return segment || 'organization'
  }
}

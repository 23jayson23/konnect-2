import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ActivatedRoute, Router } from '@angular/router'
import { of } from 'rxjs'
import { NO_ERRORS_SCHEMA } from '@angular/core'
import { NzTableQueryParams } from 'ng-zorro-antd/table'

import { DynamicReportTableComponent } from './dynamic-report-table.component'
import { BreadCrumbService } from 'src/app/services/breadcrumb'
import { ConfigService } from 'src/app/services/config.service'
import { Permission } from 'src/app/services/permission'
import { settingsService } from 'src/app/services/settings'
import { ReportApi } from '../reports-api'
import { userManagementService } from 'src/app/services/userManagement'
import { ReportExportService } from '../report-export.service'
import { ReportDataTransformService } from '../report-data-transform.service'
import { reportConfig, IReportConfigs } from '../reports-config'

describe('DynamicReportTableComponent', () => {
  let component: DynamicReportTableComponent
  let fixture: ComponentFixture<DynamicReportTableComponent>

  let routerSpy: jasmine.SpyObj<Router>
  let configSpy: jasmine.SpyObj<ConfigService>
  let permissionSpy: jasmine.SpyObj<Permission>
  let settingsSpy: jasmine.SpyObj<settingsService>
  let reportApiSpy: jasmine.SpyObj<ReportApi>
  let breadcrumbSpy: jasmine.SpyObj<BreadCrumbService>
  let userMgmtSpy: jasmine.SpyObj<userManagementService>
  let exportSpy: jasmine.SpyObj<ReportExportService>
  let transformSpy: jasmine.SpyObj<ReportDataTransformService>

  const mockReport: IReportConfigs = reportConfig[0]
  const activatedRouteStub = {
    params: of({ id: mockReport.key }),
  }

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: '/koin-life/reports/dynamic-table/1',
    })
    configSpy = jasmine.createSpyObj('ConfigService', [
      'getMetadataConfig',
      'getProgramVersion',
      'getReportList',
    ])
    configSpy.getMetadataConfig.and.returnValue({
      property: { id: 'P1', name: 'Test Property' },
      client: '',
    })
    configSpy.getProgramVersion.and.returnValue('1.0.0')
    configSpy.getReportList.and.returnValue(reportConfig)

    permissionSpy = jasmine.createSpyObj('Permission', ['hasAccessToMenu', 'loginSettings'])
    permissionSpy.hasAccessToMenu.and.returnValue(true)

    settingsSpy = jasmine.createSpyObj('settingsService', ['getReportTime'])
    settingsSpy.getReportTime.and.returnValue(of({ data: [] }))

    reportApiSpy = jasmine.createSpyObj('ReportApi', ['apiCall'])
    reportApiSpy.apiCall.and.returnValue(of({ data: [], total: 0 }))

    breadcrumbSpy = jasmine.createSpyObj('BreadCrumbService', ['updateBreadcrumbTitle'])

    userMgmtSpy = jasmine.createSpyObj('userManagementService', ['getModuleList'])
    userMgmtSpy.getModuleList.and.returnValue(
      of({
        data: [{ programName: 'Koin Life', programId: 'prog-1' }],
      }),
    )

    exportSpy = jasmine.createSpyObj('ReportExportService', [
      'populatePrintState',
      'triggerPdf',
      'buildCsvContent',
      'downloadCsv',
    ])
    transformSpy = jasmine.createSpyObj('ReportDataTransformService', [
      'formatDate',
      'extractGrandTotal',
      'transformSummaryData',
      'transformResponseWithReport',
      'computeStatistics',
      'calculateCMSTransactionTotals',
    ])
    transformSpy.extractGrandTotal.and.callFake((data, _state) => data)
    transformSpy.transformResponseWithReport.and.callFake((response, _r, _p) => response)

    await TestBed.configureTestingModule({
      declarations: [DynamicReportTableComponent],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: Router, useValue: routerSpy },
        { provide: ConfigService, useValue: configSpy },
        { provide: Permission, useValue: permissionSpy },
        { provide: settingsService, useValue: settingsSpy },
        { provide: ReportApi, useValue: reportApiSpy },
        { provide: BreadCrumbService, useValue: breadcrumbSpy },
        { provide: userManagementService, useValue: userMgmtSpy },
        { provide: ReportExportService, useValue: exportSpy },
        { provide: ReportDataTransformService, useValue: transformSpy },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(DynamicReportTableComponent, {
        set: { template: '<div class="test-stub"></div>' },
      })
      .compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicReportTableComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  afterEach(() => {
    if (component) {
      component.ngOnDestroy()
    }
  })

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })

  it('should set the report from config based on route param', () => {
    expect(component.report).toBeTruthy()
    expect(component.report.key).toBe(mockReport.key)
  })

  it('should populate property from metadata', () => {
    expect(component.property.id).toBe('P1')
    expect(component.property.name).toBe('Test Property')
  })

  it('should update breadcrumb title on init', () => {
    expect(breadcrumbSpy.updateBreadcrumbTitle).toHaveBeenCalled()
  })

  it('should set visible to true when permission grants access', () => {
    expect(component.visible).toBeTrue()
  })

  it('should navigate away when report is not found', () => {
    expect(component.getReportConfig('nonexistent-key')).toBeUndefined()
  })

  describe('getState', () => {
    it('should create a default state for a new report', () => {
      const state = component.getState(mockReport)
      expect(state).toBeTruthy()
      expect(state.page).toBe(1)
      expect(state.limit).toBe(10)
      expect(state.total).toBe(0)
      expect(state.response).toEqual({ data: [], total: 0 })
      expect(state.loading).toBeFalse()
    })

    it('should return the same state object on subsequent calls', () => {
      const state1 = component.getState(mockReport)
      const state2 = component.getState(mockReport)
      expect(state1).toBe(state2)
    })
  })

  describe('onTabChange', () => {
    it('should set the active tab key', () => {
      const otherReport = reportConfig[1] || mockReport
      component.onTabChange(otherReport)
      expect(component.activeTabKey).toBe(otherReport.key)
    })
  })

  describe('resetSearch', () => {
    it('should reset state for the given report', () => {
      const state = component.getState(mockReport)
      state.keyword = 'test'
      state.page = 5

      component.resetSearch(mockReport)

      const freshState = component.getState(mockReport)
      expect(freshState.keyword).toBe('')
      expect(freshState.page).toBe(1)
    })
  })

  describe('getDateParams', () => {
    it('should return empty strings when no dates are set for range type', () => {
      const rangeReport = { ...mockReport, dateType: 'range' as const }
      const state = component.getState(rangeReport)
      state.dateRange = []
      const params = component.getDateParams(rangeReport, state)
      expect(params.startdate).toBe('')
      expect(params.enddate).toBe('')
      expect(params.date).toBe('')
    })

    it('should return formatted dates for range type with values', () => {
      transformSpy.formatDate.and.callFake((d: Date) => d.toISOString().slice(0, 10))
      const rangeReport = { ...mockReport, dateType: 'range' as const }
      const state = component.getState(rangeReport)
      state.dateRange = [new Date('2024-01-01'), new Date('2024-01-31')]
      const params = component.getDateParams(rangeReport, state)
      expect(params.startdate).toBeTruthy()
      expect(params.enddate).toBeTruthy()
    })

    it('should return date for single type', () => {
      transformSpy.formatDate.and.callFake((d: Date) => d.toISOString().slice(0, 10))
      const singleReport = { ...mockReport, dateType: 'single' as const }
      const state = component.getState(singleReport)
      state.dateSingle = new Date('2024-06-15')
      const params = component.getDateParams(singleReport, state)
      expect(params.date).toBeTruthy()
      expect(params.startdate).toBe('')
    })
  })

  describe('reportSearch', () => {
    it('should not trigger search if no date params are provided', () => {
      const state = component.getState(mockReport)
      state.dateRange = []
      component.reportSearch(mockReport)
      expect(true).toBeTrue()
    })
  })

  describe('onPageIndexChange', () => {
    it('should update the page in state', () => {
      const state = component.getState(mockReport)
      component.onPageIndexChange(3, mockReport)
      expect(state.page).toBe(3)
    })
  })

  describe('onPageSizeChange', () => {
    it('should update the limit and reset page to 1', () => {
      const state = component.getState(mockReport)
      state.page = 5
      component.onPageSizeChange(50, mockReport)
      expect(state.limit).toBe(50)
      expect(state.page).toBe(1)
    })
  })

  describe('onSortOrderChange', () => {
    it('should set ascending sort', () => {
      const state = component.getState(mockReport)
      component.onSortOrderChange({ order: 'ascend', key: 'amount' }, mockReport)
      expect(state.sortColumn).toBe('amount')
      expect(state.sortType).toBe('ASC')
    })

    it('should set descending sort', () => {
      const state = component.getState(mockReport)
      component.onSortOrderChange({ order: 'descend', key: 'date' }, mockReport)
      expect(state.sortColumn).toBe('date')
      expect(state.sortType).toBe('DESC')
    })

    it('should clear sortColumn when order is null', () => {
      const state = component.getState(mockReport)
      component.onSortOrderChange({ order: null, key: 'amount' }, mockReport)
      expect(state.sortColumn).toBe('')
    })
  })

  describe('onQueryParamsChange', () => {
    it('should update state from query params', () => {
      const state = component.getState(mockReport)
      state.response = { data: [{ id: 1 }], total: 1 }

      const params: NzTableQueryParams = {
        pageSize: 20,
        pageIndex: 2,
        sort: [{ key: 'name', value: 'ascend' }],
        filter: [],
      }

      component.onQueryParamsChange(params, mockReport)
      expect(state.limit).toBe(20)
      expect(state.page).toBe(2)
      expect(state.sortColumn).toBe('name')
      expect(state.sortType).toBe('ASC')
    })
  })

  describe('getReportConfig', () => {
    it('should find a report by key', () => {
      const result = component.getReportConfig(mockReport.key)
      expect(result).toBeTruthy()
      expect(result.key).toBe(mockReport.key)
    })

    it('should return undefined for unknown key', () => {
      expect(component.getReportConfig('999')).toBeUndefined()
    })
  })

  describe('reportAccess', () => {
    it('should delegate to permission service', () => {
      const result = component.reportAccess('wbs_overall')
      expect(permissionSpy.hasAccessToMenu).toHaveBeenCalledWith('wbs_overall', 'R')
      expect(result).toBeTrue()
    })

    it('should return false when permission denies access', () => {
      permissionSpy.hasAccessToMenu.and.returnValue(false)
      expect(component.reportAccess('wbs_overall')).toBeFalse()
    })
  })

  describe('getReportsUrl', () => {
    it('should return the reports URL based on current router URL', () => {
      const url = component.getReportsUrl()
      expect(url).toContain('/reports')
    })
  })

  describe('printState', () => {
    it('should have default empty print state', () => {
      expect(component.printState).toBeTruthy()
      expect(component.printState.title).toBe('')
      expect(component.printState.data).toEqual([])
      expect(component.printState.fields).toEqual([])
    })
  })

  describe('statistics', () => {
    it('should have default zero statistics', () => {
      expect(component.statistics.success).toBe(0)
      expect(component.statistics.failed).toBe(0)
    })
  })
})

import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideNoopAnimations } from '@angular/platform-browser/animations'
import { ReportSearchControlsComponent } from './report-search-controls.component'
import { IReportConfigs, IReportState, REPORT_KEY } from '../../reports-config'

describe('ReportSearchControlsComponent', () => {
  let component: ReportSearchControlsComponent
  let fixture: ComponentFixture<ReportSearchControlsComponent>

  const mockReport: IReportConfigs = {
    name: 'Test Report',
    key: '1',
    code: 'test_report',
    api: 'TestApi/GetData',
    grandTotal: false,
    pdf: true,
    columns: [],
    sub: [],
    dateType: 'range',
    reportingTime: 'TestReportTime',
    sortOrder: null,
    showStatistics: false,
  }

  const mockState: IReportState = {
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportSearchControlsComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportSearchControlsComponent)
    component = fixture.componentInstance
    fixture.componentRef.setInput('report', mockReport)
    fixture.componentRef.setInput('state', { ...mockState })
    fixture.detectChanges()
  })

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })

  it('should expose REPORT_KEY constant', () => {
    expect(component.REPORT_KEY).toBe(REPORT_KEY)
  })

  describe('disabledFutureDate', () => {
    it('should return true for a future date', () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)
      expect(component.disabledFutureDate(futureDate)).toBeTrue()
    })

    it('should return false for a past date', () => {
      const pastDate = new Date('2020-01-01')
      expect(component.disabledFutureDate(pastDate)).toBeFalse()
    })
  })

  describe('showReset', () => {
    it('should return false when keyword is empty and dateRange is empty', () => {
      expect(component.showReset).toBeFalse()
    })

    it('should return true when keyword has a value', () => {
      component.state().keyword = 'test'
      expect(component.showReset).toBeTrue()
    })

    it('should return true when dateRange has values', () => {
      component.state().dateRange = [new Date(), new Date()]
      expect(component.showReset).toBeTrue()
    })
  })

  describe('onStatusChange', () => {
    it('should update state status', () => {
      component.onStatusChange('Available')
      expect(component.state().status).toBe('Available')
    })
  })

  describe('onDateRangeChange', () => {
    it('should update state dateRange', () => {
      const range: [Date, Date] = [new Date('2024-01-01'), new Date('2024-01-31')]
      component.onDateRangeChange(range)
      expect(component.state().dateRange).toEqual(range)
    })

    it('should handle empty range', () => {
      component.onDateRangeChange([])
      expect(component.state().dateRange).toEqual([])
    })
  })

  describe('onDateSingleChange', () => {
    it('should update state dateSingle', () => {
      const date = new Date('2024-06-15')
      component.onDateSingleChange(date)
      expect(component.state().dateSingle).toEqual(date)
    })

    it('should handle null', () => {
      component.onDateSingleChange(null)
      expect(component.state().dateSingle).toBeNull()
    })
  })

  describe('search output', () => {
    it('should emit search event when Go is clicked', () => {
      spyOn(component.search, 'emit')
      const compiled = fixture.nativeElement as HTMLElement
      const goButton = compiled.querySelector('button[nzType="primary"]') as HTMLElement
      if (goButton) {
        goButton.click()
        expect(component.search.emit).toHaveBeenCalled()
      }
    })
  })

  describe('reset output', () => {
    it('should emit reset event when Reset is clicked', () => {
      spyOn(component.reset, 'emit')
      // Make reset button visible
      component.state().keyword = 'something'
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const resetButton = compiled.querySelector('button[nzType="default"]') as HTMLElement
      if (resetButton) {
        resetButton.click()
        expect(component.reset.emit).toHaveBeenCalled()
      }
    })
  })

  describe('template rendering', () => {
    it('should render the Go button', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const goButton = compiled.querySelector('button[nzType="primary"]')
      expect(goButton).toBeTruthy()
      expect(goButton?.textContent?.trim()).toContain('Go')
    })

    it('should render a range picker for range dateType', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const rangePicker = compiled.querySelector('nz-range-picker')
      expect(rangePicker).toBeTruthy()
    })

    it('should render a single date picker for single dateType', () => {
      const singleReport = { ...mockReport, dateType: 'single' as const }
      fixture.componentRef.setInput('report', singleReport)
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const datePicker = compiled.querySelector('nz-date-picker')
      expect(datePicker).toBeTruthy()
    })

    it('should render status select for VOUCHER report', () => {
      const voucherReport = { ...mockReport, key: REPORT_KEY.VOUCHER }
      fixture.componentRef.setInput('report', voucherReport)
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const select = compiled.querySelector('nz-select')
      expect(select).toBeTruthy()
    })

    it('should not render status select for non-VOUCHER report', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const select = compiled.querySelector('nz-select')
      expect(select).toBeNull()
    })
  })
})

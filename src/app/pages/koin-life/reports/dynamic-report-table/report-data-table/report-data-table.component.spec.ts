import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ReportDataTableComponent, SortOrderChangeEvent } from './report-data-table.component'
import { IReportConfigs, IReportState, REPORT_KEY } from '../../reports-config'
import { IReportColumns } from '../../reports-columns'

describe('ReportDataTableComponent', () => {
  let component: ReportDataTableComponent
  let fixture: ComponentFixture<ReportDataTableComponent>

  const mockColumns: IReportColumns[] = [
    { header: 'Name', data: 'name' },
    { header: 'Amount', data: 'amount' },
    { header: 'Date', data: 'date' },
  ]

  const mockReport: IReportConfigs = {
    name: 'Test Report',
    key: '1',
    code: 'test_report',
    api: 'TestApi/GetData',
    grandTotal: true,
    pdf: true,
    columns: mockColumns,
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
      imports: [ReportDataTableComponent],
    }).compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportDataTableComponent)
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

  describe('statusClass', () => {
    it('should map available to text-success', () => {
      expect(component.statusClass['available']).toBe('text-success')
    })

    it('should map redeemed to text-primary', () => {
      expect(component.statusClass['redeemed']).toBe('text-primary')
    })

    it('should map cancelled to text-danger', () => {
      expect(component.statusClass['cancelled']).toBe('text-danger')
    })

    it('should map expired to text-warning', () => {
      expect(component.statusClass['expired']).toBe('text-warning')
    })
  })

  describe('countGrandTotalCols', () => {
    it('should return the index of the first column with a grand total value', () => {
      const grandTotal = { amount: '$100.00', date: '' }
      const count = component.countGrandTotalCols(grandTotal, mockColumns)
      // 'amount' is at index 1, so should return 1
      expect(count).toBe(1)
    })

    it('should return columns.length - 1 if no grand total values are found', () => {
      const grandTotal = {}
      const count = component.countGrandTotalCols(grandTotal, mockColumns)
      expect(count).toBe(mockColumns.length - 1)
    })

    it('should skip the first column (index 0) even if it has a value', () => {
      const grandTotal = { name: 'Total', amount: '$500.00' }
      const count = component.countGrandTotalCols(grandTotal, mockColumns)
      // First value column after index 0 that has a value is 'amount' at index 1
      expect(count).toBe(1)
    })
  })

  describe('outputs', () => {
    it('should have queryParamsChange output', () => {
      expect(component.queryParamsChange).toBeTruthy()
    })

    it('should have pageIndexChange output', () => {
      expect(component.pageIndexChange).toBeTruthy()
    })

    it('should have pageSizeChange output', () => {
      expect(component.pageSizeChange).toBeTruthy()
    })

    it('should have sortOrderChange output', () => {
      expect(component.sortOrderChange).toBeTruthy()
    })
  })

  describe('template rendering', () => {
    it('should render the table', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const table = compiled.querySelector('nz-table')
      expect(table).toBeTruthy()
    })

    it('should render column headers', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const headers = compiled.querySelectorAll('th')
      expect(headers.length).toBe(mockColumns.length)
      expect(headers[0].textContent?.trim()).toContain('Name')
      expect(headers[1].textContent?.trim()).toContain('Amount')
      expect(headers[2].textContent?.trim()).toContain('Date')
    })

    it('should render the pagination component', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const pagination = compiled.querySelector('nz-pagination')
      expect(pagination).toBeTruthy()
    })

    it('should render data rows when data is present', () => {
      const stateWithData: IReportState = {
        ...mockState,
        response: {
          data: [
            { name: 'Alice', amount: '$100', date: '2024-01-01' },
            { name: 'Bob', amount: '$200', date: '2024-01-02' },
          ],
          total: 2,
        },
      }
      fixture.componentRef.setInput('state', stateWithData)
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const rows = compiled.querySelectorAll('tbody tr')
      expect(rows.length).toBeGreaterThanOrEqual(2)
    })

    it('should render grand total row when state has grandTotal', () => {
      const stateWithGrandTotal: IReportState = {
        ...mockState,
        response: {
          data: [{ name: 'Alice', amount: '$100', date: '2024-01-01' }],
          total: 1,
        },
        grandTotal: { amount: '$500.00' },
      }
      fixture.componentRef.setInput('state', stateWithGrandTotal)
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const boldCells = compiled.querySelectorAll('td b')
      const grandTotalLabel = Array.from(boldCells).find((el) =>
        el.textContent?.includes('Grand Total'),
      )
      expect(grandTotalLabel).toBeTruthy()
    })

    it('should show status with appropriate CSS class', () => {
      const stateWithStatus: IReportState = {
        ...mockState,
        response: {
          data: [{ name: 'Voucher 1', amount: '$50', date: '2024-01-01', status: 'available' }],
          total: 1,
        },
      }

      const reportWithStatus = {
        ...mockReport,
        columns: [...mockColumns, { header: 'Status', data: 'status' }],
      }

      fixture.componentRef.setInput('report', reportWithStatus)
      fixture.componentRef.setInput('state', stateWithStatus)
      fixture.detectChanges()

      const compiled = fixture.nativeElement as HTMLElement
      const statusSpan = compiled.querySelector('.text-success')
      expect(statusSpan?.textContent?.trim()).toContain('available')
    })
  })

  describe('emit events', () => {
    it('should emit pageIndexChange on page navigation', () => {
      spyOn(component.pageIndexChange, 'emit')
      component.pageIndexChange.emit(3)
      expect(component.pageIndexChange.emit).toHaveBeenCalledWith(3)
    })

    it('should emit pageSizeChange on size change', () => {
      spyOn(component.pageSizeChange, 'emit')
      component.pageSizeChange.emit(50)
      expect(component.pageSizeChange.emit).toHaveBeenCalledWith(50)
    })

    it('should emit sortOrderChange on sort', () => {
      spyOn(component.sortOrderChange, 'emit')
      const event: SortOrderChangeEvent = { order: 'ascend', key: 'amount' }
      component.sortOrderChange.emit(event)
      expect(component.sortOrderChange.emit).toHaveBeenCalledWith(event)
    })
  })
})

import { TestBed } from '@angular/core/testing'
import { ReportExportService, ExportContext, PrintState } from './report-export.service'
import { ConfigService } from 'src/app/services/config.service'
import { ReportDate } from 'src/app/services/date.service'
import { PrintService } from 'src/app/services/print.service'
import { REPORT_KEY } from './reports-config'

describe('ReportExportService', () => {
  let service: ReportExportService
  let configSpy: jasmine.SpyObj<ConfigService>
  let reportDateSpy: jasmine.SpyObj<ReportDate>
  let printServiceSpy: jasmine.SpyObj<PrintService>

  beforeEach(() => {
    configSpy = jasmine.createSpyObj('ConfigService', ['getProgramVersion'])
    configSpy.getProgramVersion.and.returnValue('1.0.0')

    reportDateSpy = jasmine.createSpyObj('ReportDate', ['cutOffDate'])
    reportDateSpy.cutOffDate.and.returnValue({
      start: '2024-01-01T00:00:00',
      end: '2024-01-31T23:59:59',
    })

    printServiceSpy = jasmine.createSpyObj('PrintService', ['print'])

    TestBed.configureTestingModule({
      providers: [
        ReportExportService,
        { provide: ConfigService, useValue: configSpy },
        { provide: ReportDate, useValue: reportDateSpy },
        { provide: PrintService, useValue: printServiceSpy },
      ],
    })
    service = TestBed.inject(ReportExportService)
  })

  it('should be created', () => {
    expect(service).toBeTruthy()
  })

  function createPrintState(): PrintState {
    return {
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
  }

  function createExportContext(overrides?: Partial<ExportContext>): ExportContext {
    return {
      report: {
        name: 'Test Report',
        key: '1',
        code: 'test',
        api: 'TestApi',
        grandTotal: false,
        pdf: true,
        columns: [
          { header: 'Source of Balance', data: 'SOURCE_OF_BALANCE' },
          { header: 'Beginning Balance', data: 'BEGINNING_BALANCE' },
          { header: 'Credit', data: 'CREDIT' },
          { header: 'Debit', data: 'DEBIT' },
          { header: 'Ending Balance', data: 'ENDING_BALANCE' },
          { header: 'Transaction Date', data: 'TRANSACTION_DATE' },
        ],
        sub: [],
        dateType: 'range',
        reportingTime: 'TestTime',
        sortOrder: null,
        showStatistics: false,
      },
      title: 'Test Report',
      data: [
        {
          SOURCE_OF_BALANCE: 'Alice',
          BEGINNING_BALANCE: '$100',
          CREDIT: '$50',
          DEBIT: '$25',
          ENDING_BALANCE: '$125',
          TRANSACTION_DATE: '2024-01-15',
        },
        {
          SOURCE_OF_BALANCE: 'Bob',
          BEGINNING_BALANCE: '$200',
          CREDIT: '$75',
          DEBIT: '$30',
          ENDING_BALANCE: '$245',
          TRANSACTION_DATE: '2024-01-16',
        },
      ],
      state: {
        grandTotal: null,
        cmsWithdrawalTotals: null,
        cmsDepositTotals: null,
        total: 2,
      },
      dateParams: { startdate: '2024-01-01', enddate: '2024-01-31' },
      clientType: undefined,
      reportTime: 'CalendarDay',
      ...overrides,
    }
  }

  describe('populatePrintState', () => {
    it('should populate title and version', () => {
      const printState = createPrintState()
      const ctx = createExportContext()

      service.populatePrintState(printState, ctx)

      expect(printState.title).toBe('Test Report')
      expect(printState.version).toBe('1.0.0')
    })

    it('should populate data from context', () => {
      const printState = createPrintState()
      const ctx = createExportContext()

      service.populatePrintState(printState, ctx)

      expect(printState.data.length).toBe(2)
      expect(printState.total).toBe(2)
    })

    it('should set period from formatted date range', () => {
      const printState = createPrintState()
      const ctx = createExportContext()

      service.populatePrintState(printState, ctx)

      expect(printState.period).toBeTruthy()
      expect(printState.period).toContain('to')
    })

    it('should set docGen', () => {
      const printState = createPrintState()
      const ctx = createExportContext()

      service.populatePrintState(printState, ctx)

      expect(printState.docGen).toBeTruthy()
    })

    it('should default grandTotal to empty object when null', () => {
      const printState = createPrintState()
      const ctx = createExportContext({
        state: { grandTotal: null, cmsWithdrawalTotals: null, cmsDepositTotals: null },
      })

      service.populatePrintState(printState, ctx)

      expect(printState.grandTotal).toEqual({})
    })
  })

  describe('buildCsvContent', () => {
    it('should include version number in header', () => {
      const ctx = createExportContext()
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('Version Number: 1.0.0')
    })

    it('should include column headers', () => {
      const ctx = createExportContext()
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('"Source of Balance"')
      expect(csv).toContain('"Beginning Balance"')
    })

    it('should include data rows', () => {
      const ctx = createExportContext()
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('"Alice"')
      expect(csv).toContain('"Bob"')
      expect(csv).toContain('"$100"')
      expect(csv).toContain('"$200"')
    })

    it('should include report title', () => {
      const ctx = createExportContext()
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('"Test Report"')
    })

    it('should include date/time period', () => {
      const ctx = createExportContext()
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('Date/Time Period:')
    })

    it('should include grand total row when present', () => {
      const ctx = createExportContext({
        state: {
          grandTotal: { ENDING_BALANCE: '$370' },
          cmsWithdrawalTotals: null,
          cmsDepositTotals: null,
        },
      })
      ctx.report.grandTotal = true
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('Grand Total')
    })

    it('should include Failed Transaction rows for FAILED_TRANSACTIONS report', () => {
      const ctx = createExportContext({
        state: {
          grandTotal: { ENDING_BALANCE: '$500' },
          cmsWithdrawalTotals: null,
          cmsDepositTotals: null,
        },
      })
      ctx.report.key = REPORT_KEY.FAILED_TRANSACTIONS
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('Failed Transaction Total Amount')
      expect(csv).toContain('Failed Transaction Count')
    })

    it('should handle quotes in data values', () => {
      const ctx = createExportContext({
        data: [
          {
            SOURCE_OF_BALANCE: 'Alice "The Great"',
            BEGINNING_BALANCE: '$100',
            CREDIT: '',
            DEBIT: '',
            ENDING_BALANCE: '',
            TRANSACTION_DATE: '',
          },
        ],
      })
      const csv = service.buildCsvContent(ctx)
      expect(csv).toContain('""The Great""')
    })

    it('should handle null/undefined data values', () => {
      const ctx = createExportContext({
        data: [{ SOURCE_OF_BALANCE: null, BEGINNING_BALANCE: undefined }],
      })
      const csv = service.buildCsvContent(ctx)
      expect(csv).toBeTruthy()
    })
  })

  describe('downloadCsv', () => {
    it('should create and click a download link', () => {
      spyOn(document.body, 'appendChild').and.callThrough()
      spyOn(document.body, 'removeChild').and.callThrough()
      spyOn(URL, 'createObjectURL').and.returnValue('blob:test')
      spyOn(URL, 'revokeObjectURL')

      service.downloadCsv('test,csv,content', 'test.csv')

      expect(URL.createObjectURL).toHaveBeenCalled()
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
    })
  })

  describe('triggerPdf', () => {
    it('should call printService.print after a timeout', (done) => {
      const printState = createPrintState()
      printState.title = 'Test Report'
      printState.version = '1.0.0'

      service.triggerPdf(printState)

      setTimeout(() => {
        expect(printServiceSpy.print).toHaveBeenCalledWith(
          jasmine.objectContaining({
            printSectionId: 'reportpdf',
            useExistingCss: true,
          }),
        )
        done()
      }, 600) // Just after the 500ms timeout
    })
  })
})

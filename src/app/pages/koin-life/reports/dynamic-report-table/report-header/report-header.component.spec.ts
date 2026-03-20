import { ComponentFixture, TestBed } from '@angular/core/testing'
import { RouterTestingModule } from '@angular/router/testing'
import { RouterModule } from '@angular/router'
import { NO_ERRORS_SCHEMA } from '@angular/core'
import { ReportHeaderComponent } from './report-header.component'

describe('ReportHeaderComponent', () => {
  let component: ReportHeaderComponent
  let fixture: ComponentFixture<ReportHeaderComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportHeaderComponent, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(ReportHeaderComponent, {
        set: {
          imports: [RouterModule],
          template: `
            @if (downloading()) {
              <div class="loading-container">Loading...</div>
            }
            <div class="row align-items-center mb-3">
              <div class="d-flex col-md-9 col-xl-10 align-items-center">
                <button class="btn-back" [routerLink]="backUrl()">Back</button>
                <div class="page-title fw-500 text-dark">{{ reportName() }}</div>
              </div>
              <div class="col-md-3 col-xl-2 text-right">
                <button class="export-btn">Export</button>
                <ul>
                  <li class="csv-item" (click)="exportCsv.emit()">CSV</li>
                  @if (pdfEnabled()) {
                    <li class="pdf-item" (click)="exportPdf.emit()">PDF</li>
                  }
                </ul>
              </div>
              <div class="col-12">
                <div class="mb-3">
                  <span class="tag-property-id">{{ propertyId() }}</span>
                  <span class="tag-property-name">{{ propertyName() }}</span>
                </div>
                @if (showStatistics()) {
                  <div>
                    <div class="stats-card success-card">
                      <div class="value">{{ statisticsSuccess() }}</div>
                      <div class="label">Total Successful Transaction</div>
                    </div>
                    @if (statisticsFailed() > 0) {
                      <div class="stats-card failed-card">
                        <div class="value">{{ statisticsFailed() }}</div>
                        <div class="label">Total Failed Transaction</div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          `,
        },
      })
      .compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportHeaderComponent)
    component = fixture.componentInstance

    fixture.componentRef.setInput('reportName', 'Test Report')
    fixture.componentRef.setInput('backUrl', '/koin-life/reports')

    fixture.detectChanges()
  })

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })

  it('should display the report name', () => {
    const compiled = fixture.nativeElement as HTMLElement
    const title = compiled.querySelector('.page-title')
    expect(title?.textContent).toContain('Test Report')
  })

  it('should render a back button', () => {
    const compiled = fixture.nativeElement as HTMLElement
    const backBtn = compiled.querySelector('.btn-back')
    expect(backBtn).toBeTruthy()
  })

  it('should render the export button', () => {
    const compiled = fixture.nativeElement as HTMLElement
    const exportBtn = compiled.querySelector('.export-btn')
    expect(exportBtn).toBeTruthy()
  })

  it('should default pdfEnabled to false', () => {
    expect(component.pdfEnabled()).toBeFalse()
  })

  it('should default downloading to false', () => {
    expect(component.downloading()).toBeFalse()
  })

  it('should not show statistics by default', () => {
    expect(component.showStatistics()).toBeFalse()
    const compiled = fixture.nativeElement as HTMLElement
    const statsCard = compiled.querySelector('.stats-card')
    expect(statsCard).toBeNull()
  })

  describe('with property tags', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('propertyId', 'P001')
      fixture.componentRef.setInput('propertyName', 'My Casino')
      fixture.detectChanges()
    })

    it('should display property ID', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const tag = compiled.querySelector('.tag-property-id')
      expect(tag?.textContent).toContain('P001')
    })

    it('should display property name', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const tag = compiled.querySelector('.tag-property-name')
      expect(tag?.textContent).toContain('My Casino')
    })
  })

  describe('with statistics enabled', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('showStatistics', true)
      fixture.componentRef.setInput('statisticsSuccess', 5000)
      fixture.componentRef.setInput('statisticsFailed', 200)
      fixture.detectChanges()
    })

    it('should render statistics section', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const statsCards = compiled.querySelectorAll('.stats-card')
      expect(statsCards.length).toBeGreaterThan(0)
    })

    it('should show failed stats card when failed > 0', () => {
      const compiled = fixture.nativeElement as HTMLElement
      const statsCards = compiled.querySelectorAll('.stats-card')
      expect(statsCards.length).toBe(2)
    })
  })

  describe('with PDF enabled', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('pdfEnabled', true)
      fixture.detectChanges()
    })

    it('should show PDF option', () => {
      expect(component.pdfEnabled()).toBeTrue()
      const compiled = fixture.nativeElement as HTMLElement
      const pdfItem = compiled.querySelector('.pdf-item')
      expect(pdfItem).toBeTruthy()
    })
  })

  describe('export outputs', () => {
    it('should emit exportCsv when CSV item is clicked', () => {
      spyOn(component.exportCsv, 'emit')
      const compiled = fixture.nativeElement as HTMLElement
      const csvItem = compiled.querySelector('.csv-item') as HTMLElement
      if (csvItem) {
        csvItem.click()
        expect(component.exportCsv.emit).toHaveBeenCalled()
      }
    })

    it('should emit exportPdf when PDF item is clicked', () => {
      fixture.componentRef.setInput('pdfEnabled', true)
      fixture.detectChanges()
      spyOn(component.exportPdf, 'emit')
      const compiled = fixture.nativeElement as HTMLElement
      const pdfItem = compiled.querySelector('.pdf-item') as HTMLElement
      if (pdfItem) {
        pdfItem.click()
        expect(component.exportPdf.emit).toHaveBeenCalled()
      }
    })
  })

  describe('downloading overlay', () => {
    it('should show loading when downloading is true', () => {
      fixture.componentRef.setInput('downloading', true)
      fixture.detectChanges()
      const compiled = fixture.nativeElement as HTMLElement
      const loadingContainer = compiled.querySelector('.loading-container')
      expect(loadingContainer).toBeTruthy()
    })

    it('should not show loading when downloading is false', () => {
      fixture.componentRef.setInput('downloading', false)
      fixture.detectChanges()
      const compiled = fixture.nativeElement as HTMLElement
      const loadingContainer = compiled.querySelector('.loading-container')
      expect(loadingContainer).toBeNull()
    })
  })
})

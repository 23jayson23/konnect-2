import { ComponentFixture, TestBed } from '@angular/core/testing'

import { DashboardPDFComponent } from './dashboard-pdf.component'

describe('DashboardPDFComponent', () => {
  let component: DashboardPDFComponent
  let fixture: ComponentFixture<DashboardPDFComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DashboardPDFComponent],
    }).compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardPDFComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})

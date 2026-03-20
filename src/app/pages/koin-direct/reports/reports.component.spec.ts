import { ComponentFixture, TestBed } from '@angular/core/testing'

import { KDReportsComponent } from './reports.component'

describe('KDReportsComponent', () => {
  let component: KDReportsComponent
  let fixture: ComponentFixture<KDReportsComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [KDReportsComponent],
    }).compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(KDReportsComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})

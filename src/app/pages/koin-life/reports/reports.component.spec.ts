import { ComponentFixture, TestBed } from '@angular/core/testing'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { Store } from '@ngrx/store'
import { CurrencyPipe } from '@angular/common'
import { NzModalService } from 'ng-zorro-antd/modal'
import { NO_ERRORS_SCHEMA } from '@angular/core'

import { ReportsComponent } from './reports.component'
import { reportService } from 'src/app/services/report'
import { Permission } from 'src/app/services/permission'
import { ReportDate } from 'src/app/services/date.service'

describe('ReportsComponent', () => {
  let component: ReportsComponent
  let fixture: ComponentFixture<ReportsComponent>
  let routerSpy: jasmine.SpyObj<Router>
  let permissionSpy: jasmine.SpyObj<Permission>
  let reportDateSpy: jasmine.SpyObj<ReportDate>

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'])
    permissionSpy = jasmine.createSpyObj('Permission', ['hasAccessToMenu'])
    permissionSpy.hasAccessToMenu.and.returnValue(true)
    reportDateSpy = jasmine.createSpyObj('ReportDate', ['getTime'])
    reportDateSpy.getTime.and.returnValue({ start: '00:00:00', end: '00:00:00' })

    await TestBed.configureTestingModule({
      declarations: [ReportsComponent],
      imports: [CommonModule, FormsModule],
      providers: [
        CurrencyPipe,
        { provide: Router, useValue: routerSpy },
        { provide: NzModalService, useValue: jasmine.createSpyObj('NzModalService', ['create']) },
        { provide: Store, useValue: jasmine.createSpyObj('Store', ['dispatch', 'pipe']) },
        { provide: Permission, useValue: permissionSpy },
        { provide: reportService, useValue: jasmine.createSpyObj('reportService', ['getReport']) },
        { provide: ReportDate, useValue: reportDateSpy },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(ReportsComponent, {
        set: {
          template: `
            <div>
              <div *ngFor="let r of filteredTable">
                <button (click)="setTab(r.key)">{{ r.name }}</button>
              </div>
            </div>
          `,
        },
      })
      .compileComponents()
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportsComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })

  it('should initialize with grid listType', () => {
    expect(component.listType).toBe('grid')
  })

  it('should populate filteredTable on init', () => {
    expect(component.filteredTable.length).toBeGreaterThan(0)
  })

  it('should call reportDate.getTime on init', () => {
    expect(reportDateSpy.getTime).toHaveBeenCalledWith('GamingDay')
  })

  describe('sortList', () => {
    it('should sort items alphabetically by name', () => {
      const items = [{ name: 'Zebra' }, { name: 'Alpha' }, { name: 'Middle' }]
      const sorted = component.sortList(items)
      expect(sorted[0].name).toBe('Alpha')
      expect(sorted[1].name).toBe('Middle')
      expect(sorted[2].name).toBe('Zebra')
    })

    it('should handle items with same name', () => {
      const items = [{ name: 'Same' }, { name: 'Same' }]
      const sorted = component.sortList(items)
      expect(sorted.length).toBe(2)
    })

    it('should be case insensitive', () => {
      const items = [{ name: 'banana' }, { name: 'Apple' }]
      const sorted = component.sortList(items)
      expect(sorted[0].name).toBe('Apple')
      expect(sorted[1].name).toBe('banana')
    })
  })

  describe('setTab', () => {
    it('should navigate to the dynamic table with the given id', () => {
      component.setTab('5')
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/koin-life/reports/dynamic-table', '5'])
    })

    it('should navigate with undefined if no id is passed', () => {
      component.setTab()
      expect(routerSpy.navigate).toHaveBeenCalledWith([
        '/koin-life/reports/dynamic-table',
        undefined,
      ])
    })
  })

  describe('filterList', () => {
    it('should reset filteredTable to full reportLists when keyword is empty', () => {
      component.keyword = ''
      component.filterList()
      expect(component.filteredTable).toBe(component.reportLists)
    })

    it('should filter results based on keyword using Fuse search', () => {
      const knownReport = component.reportLists[0]
      component.keyword = knownReport.name.split(' ')[0]
      component.filterList()
      expect(component.filteredTable.length).toBeGreaterThanOrEqual(1)
      expect(component.filteredTable.some((item) => item.name === knownReport.name)).toBeTrue()
    })

    it('should return empty array for a keyword that matches nothing', () => {
      component.keyword = 'xyznonexistent12345'
      component.filterList()
      expect(component.filteredTable.length).toBe(0)
    })
  })

  describe('template rendering', () => {
    it('should render report buttons when permission grants access', () => {
      permissionSpy.hasAccessToMenu.and.returnValue(true)
      fixture.detectChanges()
      const compiled = fixture.nativeElement as HTMLElement
      const buttons = compiled.querySelectorAll('button')
      expect(buttons.length).toBeGreaterThan(0)
    })
  })
})

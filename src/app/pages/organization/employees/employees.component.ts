import { Component, OnInit } from '@angular/core'
import { Router, NavigationEnd } from '@angular/router'
import { Permission } from 'src/app/services/permission'
import { filter } from 'rxjs/operators'

@Component({
  standalone: false,
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss'],
})
export class EmployeesComponent implements OnInit {
  tabs = [
    {
      name: 'Users',
      key: '0',
      code: 'users',
      route: 'users',
    },
    {
      name: 'Groups',
      key: '1',
      code: 'groups',
      route: 'groups',
    },
    {
      name: 'Roles',
      key: '2',
      code: 'roles',
      route: 'roles',
    },
  ]

  tabsWithPermissions: any[] = []
  selectedTabIndex = 0

  constructor(
    private router: Router,
    public permission: Permission,
  ) {}

  ngOnInit(): void {
    this.getReadAccess()
    this.syncTabWithRoute()
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.syncTabWithRoute()
    })
  }

  getReadAccess(): void {
    this.tabsWithPermissions = this.tabs.filter((x) => this.permission.hasAccessToMenu(x.code, 'R'))
  }

  syncTabWithRoute(): void {
    const currentRoute = this.router.url.split('/').pop()
    const tabIndex = this.tabsWithPermissions.findIndex((tab) => tab.route === currentRoute)
    this.selectedTabIndex = tabIndex >= 0 ? tabIndex : 0
  }

  onTabChange(index: number): void {
    if (index < this.tabsWithPermissions.length) {
      const route = this.tabsWithPermissions[index].route
      this.router.navigate(['/organization/employees', route])
    }
  }
}

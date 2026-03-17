import { Component, OnInit } from '@angular/core'
import { NavigationStart, Router } from '@angular/router'
import { select, Store } from '@ngrx/store'
import * as _ from 'lodash'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { filter } from 'rxjs/operators'
import { MiscFunctions } from 'src/app/misc'
import { ConfigService } from 'src/app/services/config.service'
import { LocalService } from 'src/app/services/local.service'
import { MenuService } from 'src/app/services/menu'
import { Permission } from 'src/app/services/permission/index'
import * as Reducers from 'src/app/store/reducers'
import * as SettingsActions from 'src/app/store/settings/actions'
import * as UserActions from 'src/app/store/user/actions'

@Component({
  standalone: false,
  selector: 'cui-menu-left',
  templateUrl: './menu-left.component.html',
  styleUrls: ['./menu-left.component.scss'],
})
export class MenuLeftComponent implements OnInit {
  menuColor: String
  isMenuShadow: Boolean
  isMenuUnfixed: Boolean
  isSidebarOpen: Boolean
  isMobileView: Boolean
  leftMenuWidth: Number
  isMenuCollapsed: Boolean
  isMobileMenuOpen: Boolean
  logo: String
  menuData: any[]
  menuDataActivated: any[]
  role: String
  logoutConfirmationModal = false
  settingsSelected: boolean = false
  currentCategory: any = null

  constructor(
    private menuService: MenuService,
    private store: Store<any>,
    private router: Router,
    private notification: NzNotificationService,
    public permission: Permission,
    private localService: LocalService,
    private misc: MiscFunctions,
    private config: ConfigService,
  ) {}

  ngOnInit() {
    // this.permission.idleTimeOut(this.authSettings.SessionTimeout)
    const settings = this.permission.loginSettings()
    // setTimeout(() => {
    //   if (settings) {
    //     this.permission.idleTimeOut(settings['SESSION_TIMEOUT'])
    //   }
    // }, 1000)

    this.store.pipe(select(Reducers.getUser)).subscribe((state) => {
      this.role = state.role
    })
    this.menuService.getMenuData().subscribe((menuData) => (this.menuData = menuData))
    this.store.pipe(select(Reducers.getSettings)).subscribe((state) => {
      this.menuColor = state.menuColor
      this.isMenuShadow = state.isMenuShadow
      this.isMenuUnfixed = state.isMenuUnfixed
      this.isSidebarOpen = state.isSidebarOpen
      this.isMobileView = state.isMobileView
      this.leftMenuWidth = state.leftMenuWidth
      this.isMenuCollapsed = state.isMenuCollapsed
      this.isMobileMenuOpen = state.isMobileMenuOpen
      this.logo = state.logo
    })
    var element = document.getElementById('top-searchbar')
    if (this.isMenuCollapsed) {
      element.classList.add('collapsed')
    } else {
      element.classList.remove('collapsed')
    }
    this.settingsSelected = this.router.url == '/settings'

    // console.log(this.permission.getMenuAccess())
    this.activateMenu(this.router.url)
    this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe((event: NavigationStart) => {
        this.activateMenu(event.url ? event.url : null)
      })
  }

  showSearchModal() {
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isLiveSearchVisible: true,
      }),
    )
  }

  activateMenu(url: any, menuData = this.menuData) {
    menuData = JSON.parse(JSON.stringify(menuData))

    // First, try exact match
    let pathWithSelection = this.getPath({ url: url }, menuData, (entry: any) => entry, 'url')

    // If no exact match, try to find a parent menu item that matches the beginning of the URL
    if (!pathWithSelection) {
      pathWithSelection = this.findParentMenuMatch(url, menuData)
    }

    if (pathWithSelection) {
      pathWithSelection.pop().selected = true
      _.each(pathWithSelection, (parent: any) => (parent.open = true))
    }
    // Assign category to each item for grouping
    this.assignCategoriesToItems(menuData)
    this.menuDataActivated = menuData.slice()
  }

  findParentMenuMatch(url: string, menuData: any[], path: any[] = []): any[] | null {
    for (const item of menuData) {
      const itemPath = path.concat(item)

      // Check if the URL starts with this item's URL (for parent matching)
      if (item.url && url.startsWith(item.url)) {
        return itemPath
      }

      // Recursively check children
      if (item.children && item.children.length > 0) {
        const childPath = this.findParentMenuMatch(url, item.children, itemPath)
        if (childPath) return childPath
      }
    }
    return null
  }

  assignCategoriesToItems(menuData: any[], currentCategory: any = null) {
    menuData.forEach((item) => {
      if (item.category) {
        currentCategory = item
      } else {
        item._category = currentCategory
      }
    })
  }

  getPath(
    element: any,
    source: any,
    property: any,
    keyProperty = 'key',
    childrenProperty = 'children',
    path = [],
  ) {
    let found = false
    const getElementChildren = (value: any) => _.get(value, childrenProperty)
    const getElementKey = (value: any) => _.get(value, keyProperty)
    const key = getElementKey(element)
    return (
      _.some(source, (e: any) => {
        if (getElementKey(e) === key) {
          path.push(e)
          return true
        } else {
          return (found = this.getPath(
            element,
            getElementChildren(e),
            property,
            keyProperty,
            childrenProperty,
            path.concat(e),
          ))
        }
      }) &&
      (found || _.map(path, property))
    )
  }

  toggleSettings() {
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isSidebarOpen: !this.isSidebarOpen,
      }),
    )
  }

  setNav(type?) {}

  onCollapse(value: any) {
    var element = document.getElementById('top-searchbar')
    if (value) {
      element.classList.add('collapsed')
    } else {
      element.classList.remove('collapsed')
    }
    if (this.isMobileMenuOpen) return this.toggleMobileMenu()
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isMenuCollapsed: value,
      }),
    )
  }
  toggleMobileMenu() {
    this.store.dispatch(
      new SettingsActions.SetStateAction({
        isMobileMenuOpen: !this.isMobileMenuOpen,
      }),
    )
  }

  logout() {
    this.store.dispatch(new UserActions.Logout())
    // this.localService.clearToken()
  }

  showConfirmation() {
    this.logoutConfirmationModal = true
  }

  toggleCategory(category: any) {
    category.open = !category.open
    this.menuDataActivated = this.menuDataActivated.slice()
  }

  redirect() {
    this.router.navigate([this.misc.landingPage])
  }

  hasMenuItemAccess(menuKey: string, access: string = 'R'): boolean {
    // Permission service handles alternate key resolution (employees ↔ user_management, players ↔ customers)
    return this.permission.hasAccessToMenu(menuKey, access as any)
  }

  hasAccessibleMenuChildren(menuKey: string): boolean {
    // Permission service handles alternate key resolution
    return this.permission.hasAccessibleReportChildren(menuKey)
  }

  hasCategoryItems(category: any): boolean {
    // Check if this category has any accessible menu items
    if (!this.menuDataActivated) return false

    return this.menuDataActivated.some((item) => {
      // Skip categories and find items that belong to this category
      if (!item.category && item._category === category) {
        // Check if the item is accessible
        if (!item.roles || item.roles.includes(this.role)) {
          return (
            this.hasMenuItemAccess(item.key, 'R') &&
            (item.key.indexOf('report') === -1 || this.hasAccessibleMenuChildren(item.key))
          )
        }
      }
      return false
    })
  }

  getMenuByCategory() {
    const allowedCategories = new Set<string>(['organization', 'koin-life', 'koin-direct'])
    const filteredCategories = new Set<string>()

    // Check which categories have accessible menu items
    for (const category in allowedCategories.values()) {
      if (this.permission.hasMenuCategoryAccess(category)) {
        filteredCategories.add(category)
      }
    }

    // If no specific categories, show organization by default
    if (filteredCategories.size === 0) {
      filteredCategories.add('organization')
    }

    return this.menuData.filter((item) => {
      if (item.category) {
        return filteredCategories.has(item.key)
      }
      return true
    })
  }
}

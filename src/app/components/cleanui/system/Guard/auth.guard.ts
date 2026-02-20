import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router'
import { Store } from '@ngrx/store'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { LocalService } from 'src/app/services/local.service'
import { Permission } from 'src/app/services/permission'

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  authorized: boolean

  constructor(
    private store: Store<any>,
    public router: Router,
    private localService: LocalService,
    private notification: NzNotificationService,
    private permissionService: Permission,
  ) {
    // this.store.pipe(select(Reducers.getUser)).subscribe(state => {
    //   this.authorized = state.authorized
    // })
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.localService.getJsonValue('sessionId')
    const session_expiry = this.localService.getJsonValue('session_expiry')
    const logTime = this.localService.getJsonValue('log_time')
    const userInfo = this.localService.getJsonValue('userInfo')
    const user = userInfo ? JSON.parse(userInfo) : null
    let timer = 10
    let dateTimerInterval = timer * 60 * 1000
    let expiry = logTime + dateTimerInterval
    const allow =
      currentUser && expiry > +new Date().getTime() && user
        ? user.data.isForceChangePassword == 0
        : false

    if (allow) {
      // Check permissions if route requires them
      const permissionConfig = route.data['permission']
      if (permissionConfig) {
        const { module, access = 'R' } = permissionConfig

        // Support array of modules (OR logic - require at least one)
        if (Array.isArray(module)) {
          const hasAccess = module.some(m => this.permissionService.hasAccessToMenu(m, access))
          if (!hasAccess) {
            this.router.navigate(['/organization/dashboard'])
            return false
          }
        } else {
          // Single module permission check
          if (!this.permissionService.hasAccessToMenu(module, access)) {
            this.router.navigate(['/organization/dashboard'])
            return false
          }
        }
      }

      // logged in and authorized so return true
      return true
    }
    // not logged in so redirect to login page with the return url
    const returnUrl = state.url.startsWith('/') ? state.url : '/' + state.url
    localStorage.setItem('returnUrl', returnUrl)
    this.router.navigate(['/auth/login'])
    return false
  }
}

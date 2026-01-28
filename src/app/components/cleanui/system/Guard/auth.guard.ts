import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router'
import { Store } from '@ngrx/store'
import { NzNotificationService } from 'ng-zorro-antd'
import { LocalService } from 'src/app/services/local.service'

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
      // logged in so return true
      return true
    }
    // not logged in so redirect to login page with the return url
    const returnUrl = state.url.startsWith('/') ? state.url : '/' + state.url
    localStorage.setItem('returnUrl', returnUrl)
    this.router.navigate(['/auth/login'])
    return false
  }
}

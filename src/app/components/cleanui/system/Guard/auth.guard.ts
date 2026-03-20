import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router'
import { LocalService } from 'src/app/services/local.service'

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(
    public router: Router,
    private localService: LocalService,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const sessionId = this.localService.getJsonValue('sessionId')
    const sessionExpiry = this.localService.getJsonValue('session_expiry')
    const userInfo = this.localService.getJsonValue('userInfo')
    const user = userInfo ? JSON.parse(userInfo) : null

    const hasSession = !!sessionId
    const isNotExpired = typeof sessionExpiry === 'number' && sessionExpiry > Date.now()
    const isNotForceChange = user?.data?.isForceChangePassword == 0

    if (hasSession && isNotExpired && isNotForceChange) {
      return true
    }

    // Not authenticated — save the attempted URL so login can redirect back
    const returnUrl = state.url.startsWith('/') ? state.url : '/' + state.url
    localStorage.setItem('returnUrl', returnUrl)
    this.router.navigate(['/auth/login'])
    return false
  }
}

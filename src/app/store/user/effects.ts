import { Permission } from 'src/app/services/permission/index'
import { Injectable } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects'
import { Action, select, Store } from '@ngrx/store'
import { Observable, of, EMPTY, from } from 'rxjs'
import { map, switchMap, catchError, withLatestFrom, concatMap } from 'rxjs/operators'
import store from 'store'
import { NzNotificationService } from 'ng-zorro-antd/notification'

import * as Reducers from 'src/app/store/reducers'
import * as UserActions from './actions'
import { jwtAuthService } from 'src/app/services/jwt'
import { Console } from 'console'
import * as moment from 'moment'
import { LocalService } from 'src/app/services/local.service'
import { StorageService } from 'src/app/services/storage.service'
import { MiscFunctions } from 'src/app/misc'

@Injectable()
export class UserEffects implements OnInitEffects {
  constructor(
    private actions: Actions,
    private jwtAuthService: jwtAuthService,
    private router: Router,
    private route: ActivatedRoute,
    private rxStore: Store<any>,
    private notification: NzNotificationService,
    private permission: Permission,
    private localService: LocalService,
    private storageService: StorageService,
    private misc: MiscFunctions,
  ) {}
  settings = {}
  ngrxOnInitEffects(): Action {
    return { type: '' }
  }

  async ngOnInit() {
    this.settings = this.permission.loginSettings()
  }

  login = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.LOGIN),
      map((action: UserActions.Login) => action.payload),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        // jwt login
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService.login(payload.email, payload.password, payload.ipAddress).pipe(
            map((response) => {
              // Derive the in-memory AES key from the plaintext password before
              // writing any encrypted values to localStorage.
              this.storageService.initializeKey(payload.password)
              this.localService.setJsonValue('login_time', moment(new Date()))
              this.localService.setJsonValue('userInfo', JSON.stringify(response))
              this.localService.setJsonValue('sessionId', response.SessionId)

              let dateTimerInterval = parseFloat(this.settings['SESSION_TIMEOUT']) * 60 * 1000
              let lastTime = new Date().getTime()
              this.localService.setJsonValue('session_expiry', lastTime + dateTimerInterval)
              if (response.IsForceChangePassword === '1') {
                this.router.navigate(['/auth/forgot-password/setup-password']) // redirect to change pw
              } else {
                this.router.navigate([this.misc.landingPage]) // redirect to root route on auth pages
              }

              /* [temporary condition] remove failed attempt of user (added by prince) */
              store.remove(`failed_${this.localService.getJsonValue('userEmail')}`)
              /* ends here */

              return new UserActions.LoginSuccessful('') // success login even if failed to fetch user data..
            }),
            catchError((err) => {
              const max_attempt = this.settings['MAX_ATTEMP']
              const timeout = this.settings['USER_LOCK_TIMEOUT']
              const dailyReset = this.settings['DAILY_LIMIT_PASSWORD']
              const error = err.error
              if (error.IsUserLock == '1') {
                this.notification.warning(
                  'Too Many Failed Login Attempts',
                  `You have had too many failed login attempts within a short period of time. Please try again in ${Number(
                    error.RemainingTime,
                  ).toFixed(0)} minutes`,
                )
                return from([{ type: UserActions.LOGIN_UNSUCCESSFUL }])
              } else {
                this.notification.warning(
                  'Auth Failed',
                  `Please check your ${this.settings['USERNAME_LABEL']} or ${this.settings['PASSWORD_LABEL']}.`,
                )
                return from([{ type: UserActions.LOGIN_UNSUCCESSFUL }])
              }
            }),
          )
        }
      }),
    ),
  )

  register = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.REGISTER),
      map((action: UserActions.Register) => action.payload),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        // jwt register
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService.register(payload.email, payload.password, payload.name).pipe(
            map((response) => {
              if (response && response.id) {
                if (response.accessToken) {
                  store.set('accessToken', response.accessToken)
                }
                this.router.navigate(['/'])
                return new UserActions.RegisterSuccessful(response)
              }
              this.notification.warning('Registration Failed', response)
              return new UserActions.RegisterUnsuccessful()
            }),
          )
        }
      }),
    ),
  )

  loadCurrentAccount = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.LOAD_CURRENT_ACCOUNT),
      map((action: UserActions.LoadCurrentAccount) => action),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([action, settings]) => {
        // jwt load current account
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService
            .currentAccount(this.localService.getJsonValue('userInfo'))
            .pipe(
              map((response) => {
                return new UserActions.LoadCurrentAccountSuccessful(response) // success login even if failed to fetch user data..
              }),
              catchError((error) => {
                return from([{ type: UserActions.LOAD_CURRENT_ACCOUNT_UNSUCCESSFUL }])
              }),
            )
        }
        // do nothing for firebase, as user state subscribed inside firebase service
        return of(new UserActions.EmptyAction())
      }),
    ),
  )

  logout = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.LOGOUT),
      map((action: UserActions.Logout) => true),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([, settings]) => {
        // jwt logout
        return this.jwtAuthService.logout().pipe(
          map((res) => {
            // Preserve the "remember me" email before clearing storage.
            const rememberedEmail = localStorage.getItem('rememberedEmail')

            // Clear all encrypted localStorage while the key is still active,
            // then wipe the in-memory key so it cannot be reused.
            this.localService.clearToken()
            this.storageService.wipeKey()

            // Restore the remembered email so it survives logout.
            if (rememberedEmail) {
              localStorage.setItem('rememberedEmail', rememberedEmail)
            }
            this.router.navigate(['/auth/login'])
            this.notification.success('Logged Out', ``)
            return new UserActions.LogoutSuccessful('')
          }),
          catchError((error) => {
            //TODO: Temporary local logout handler if backend isn't successful (500)
            console.error('Logout API failed:', error)

            // Even though the server call failed, clean up the client so the
            // user isn't stuck in a half-logged-in state.
            const rememberedEmail = localStorage.getItem('rememberedEmail')
            this.localService.clearToken()
            this.storageService.wipeKey()
            if (rememberedEmail) {
              localStorage.setItem('rememberedEmail', rememberedEmail)
            }

            this.router.navigate(['/auth/login'])
            this.notification.warning('Logged Out', 'Session ended locally.')
            return from([{ type: UserActions.LOGOUT_UNSUCCESSFUL }])
          }),
        )
      }),
    ),
  )

  forgotPassword = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.FORGOT_PASSWORD),
      map((action: UserActions.ForgotPassword) => action.payload),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService.forgotPassword(payload.email).pipe(
            map((response) => {
              this.notification.success('Success', response.message)
              this.router.navigate(['/auth/login'])
              return new UserActions.ForgotPasswordSuccessful(response)
            }),
            catchError((err) => {
              let error = err.error.message
              this.notification.warning('Error', error)
              return from([{ type: UserActions.SET_PASSWORD_UNSUCCESSFUL }])
            }),
          )
        }
      }),
    ),
  )
  setPassword = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.SET_PASSWORD),
      map((action: UserActions.SetPassword) => action.payload),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService.setPassword(payload).pipe(
            map((response) => {
              let message = response.message
              if (message === 'Successfully Update Password.')
                message = `Successfully Updated ${this.settings['PASSWORD_LABEL']}`
              this.notification.success('Success', message)
              this.router.navigate(['/auth/forgot-password/success'])
              return new UserActions.SetPasswordSuccessful(response)
            }),
            catchError((err) => {
              let error = err.error.message
              this.notification.warning('Error', error)
              return from([{ type: UserActions.SET_PASSWORD_UNSUCCESSFUL }])
            }),
          )
        }
      }),
    ),
  )
  getLoginSettings = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.LOGIN_SETTINGS),
      map((action: UserActions.LoginSettings) => true),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        return this.jwtAuthService.getLoginSettings().pipe(
          map((res) => {
            res.LoginSettings = res.Data
            return new UserActions.LoginSettingsSuccessful(res)
          }),
          catchError((error) => {
            // let err = error.error
            // this.notification.warning('Error', `${err.message}`)
            return from([{ type: UserActions.LOGIN_SETTINGS_UNSUCCESSFUL }])
          }),
        )
      }),
    ),
  )
  setIPAddress = createEffect(() =>
    this.actions.pipe(
      ofType(UserActions.SET_IPADDRESS),
      map((action: UserActions.SetIPAddress) => action.payload),
      concatMap((action) =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([payload, settings]) => {
        if (settings.authProvider === 'jwt') {
          return this.jwtAuthService.setIPAddress(payload).pipe(
            map((response) => {
              this.notification.success('Success', response.message)
              this.router.navigate(['/auth/forgot-password/success'])
              return new UserActions.SetIPAddressSuccessful(response)
            }),
            catchError((err) => {
              let error = err.error.message
              this.notification.warning('Error', error)
              return from([{ type: UserActions.SET_PASSWORD_UNSUCCESSFUL }])
            }),
          )
        }
      }),
    ),
  )
}

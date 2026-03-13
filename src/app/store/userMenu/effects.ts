import { Injectable } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { Actions, createEffect, ofType } from '@ngrx/effects'
import { select, Store } from '@ngrx/store'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import { from, Observable, of } from 'rxjs'
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators'
import { LocalService } from 'src/app/services/local.service'
import { Permission } from 'src/app/services/permission'
import { userMenuService } from 'src/app/services/userMenu'
import * as Reducers from 'src/app/store/reducers'
import * as act from './actions'

@Injectable()
export class UserMenuEffects {
  settings = {}

  constructor(
    private actions: Actions,
    private userMenuService: userMenuService,
    private router: Router,
    private route: ActivatedRoute,
    private rxStore: Store<any>,
    private notification: NzNotificationService,
    private localService: LocalService,
    private permission: Permission,
  ) {}

  updateProfile = createEffect(() =>
    this.actions.pipe(
      ofType(act.UPDATE_PROFILE),
      map((action: act.UpdateProfile) => action.data),
      concatMap(action =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([userData, settings]) => {
        return this.userMenuService.updateProfile(userData).pipe(
          map(res => {
            let userInfo = JSON.parse(this.localService.getJsonValue('userInfo'))
            userInfo = {
              ...userInfo,
              data: userData,
            }
            this.localService.setJsonValue('userInfo', JSON.stringify(userInfo))
            // this.notification.success('Success', `Profile Updated!`)
            this.localService.setJsonValue('success_message', {
              show: 'success',
              message: 'Profile successfully updated!',
            })
            this.router.navigate(['account/profile'])
            return new act.UpdateProfileSuccess(res)
          }),
          catchError(error => {
            // this.notification.warning('Error', `${error}`)
            this.localService.setJsonValue('success_message', {
              show: 'success',
              message: error,
            })
            return from([{ type: act.UPDATE_PROFILE_UNSUCCESSFUL }])
          }),
        )
      }),
    ),
  )

  updatePassword = createEffect(() =>
    this.actions.pipe(
      ofType(act.UPDATE_PASSWORD),
      map((action: act.UpdatePassword) => action.data),
      concatMap(action =>
        of(action).pipe(withLatestFrom(this.rxStore.pipe(select(Reducers.getSettings)))),
      ),
      switchMap(([userData, settings]) => {
        // this.settings = this.permission.loginSettings()
        return this.userMenuService.updatePassword(userData).pipe(
          map(res => {
            if (!res.isSuccess) {
              if (res.message === 'The password is not correct.') {
                res.message = `Incorrect old ${settings['PASSWORD_LABEL']}.`
              }
              this.notification.success('Error', res.message)
              return new act.UpdatePasswordSuccess(res)
            } else {
              this.notification.success('Success', `${settings['PASSWORD_LABEL']} Updated!`)
              return new act.UpdatePasswordSuccess(res)
            }
          }),
          catchError(error => {
            let msg = error.error.message
            if (msg === 'The password is not correct.') {
              msg = `Incorrect old ${settings['PASSWORD_LABEL']}.`
            } else if (msg === 'Unable to Change Password, Please Check Parameters.') {
              msg = `Incorrect ${settings['PASSWORD_LABEL']}.`
            }

            this.notification.warning('Error', `${msg}`)
            return from([{ type: act.UPDATE_PASSWORD_UNSUCCESSFUL }])
          }),
        )
      }),
    ),
  )
}

import { Permission } from 'src/app/services/permission/index'
import { MiscFunctions } from 'src/app/misc/index'
import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { Store } from '@ngrx/store'
import { NzNotificationService } from 'ng-zorro-antd/notification'
import * as UserMenuActions from 'src/app/store/userMenu/actions'
import session from 'store'
import { LocalService } from 'src/app/services/local.service'
import { userMenuService } from 'src/app/services/userMenu'

@Component({
  standalone: false,
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
})
export class ChangePasswordComponent implements OnInit {
  public isShownOldPW: false
  public isShownNewPW: false
  public isShownConfirmPW: false
  userData: any = {}
  error = {
    show: '',
    message: '',
    field: [],
  }

  constructor(
    private misc: MiscFunctions,
    private notification: NzNotificationService,
    private store: Store<any>,
    private permission: Permission,
    private localService: LocalService,
    private userMenuService: userMenuService,
  ) {
    this.userData = JSON.parse(this.localService.getJsonValue('userInfo'))
  }

  passwordInfo: any = {
    userName: this.userData.userName,
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
  passwordCondition = {
    condition1: false,
    condition2: false,
    condition3: false,
    condition4: false,
    condition5: false,
    condition6: false,
  }
  passwordPassed: boolean = false
  settings = {}

  ngOnInit(): void {
    this.settings = this.permission.loginSettings()
  }

  handleChange() {
    let value = this.passwordInfo.newPassword
    let cvalue = this.passwordInfo.confirmPassword

    if (this.settings['PASSWORD_MIN_CHAR'] > 0) {
      if (value.length < this.settings['PASSWORD_MIN_CHAR']) {
        this.passwordCondition.condition1 = false
      } else this.passwordCondition.condition1 = true
    } else this.passwordCondition.condition1 = true

    if (this.settings['PASSWORD_AL_CAP_LETTER'] > 0) {
      if ((value.match(/[A-Z]/g) || []).length < this.settings['PASSWORD_AL_CAP_LETTER']) {
        this.passwordCondition.condition2 = false
      } else this.passwordCondition.condition2 = true
    } else this.passwordCondition.condition2 = true

    if (this.settings['PASSWORD_AL_SML_LETTER'] > 0) {
      if ((value.match(/[a-z]/g) || []).length < this.settings['PASSWORD_AL_SML_LETTER']) {
        this.passwordCondition.condition3 = false
      } else this.passwordCondition.condition3 = true
    } else this.passwordCondition.condition3 = true

    if (this.settings['PASSWORD_AL_NUMBER'] > 0) {
      if ((value.match(/[0-9]/g) || []).length < this.settings['PASSWORD_AL_NUMBER']) {
        this.passwordCondition.condition4 = false
      } else this.passwordCondition.condition4 = true
    } else this.passwordCondition.condition4 = true

    if (this.settings['PASSWORD_AL_SPL_CHAR'] > 0) {
      if (
        (value.match(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g) || []).length <
        this.settings['PASSWORD_AL_SPL_CHAR']
      ) {
        this.passwordCondition.condition5 = false
      } else this.passwordCondition.condition5 = true
    } else this.passwordCondition.condition5 = true

    if (
      this.passwordCondition.condition1 &&
      this.passwordCondition.condition2 &&
      this.passwordCondition.condition3 &&
      this.passwordCondition.condition4 &&
      this.passwordCondition.condition5
    )
      this.passwordPassed = true
    else this.passwordPassed = false
  }

  updatePass() {
    if (this.passwordInfo.newPassword === this.passwordInfo.oldPassword) {
      // this.notification.error('Error', `New password must be different from old password.`)
      this.error = {
        show: 'error',
        message: `New ${this.settings['PASSWORD_LABEL']} must be different from old ${this.settings['PASSWORD_LABEL']}.`,
        field: [1, 2, 3],
      }
    } else if (this.passwordInfo.newPassword !== this.passwordInfo.confirmPassword) {
      // this.notification.error('Error', `New password mismatch!`)
      this.error = {
        show: 'error',
        message: `New ${this.settings['PASSWORD_LABEL']} mismatch!`,
        field: [2, 3],
      }
    } else {
      // this.store.dispatch(new UserMenuActions.UpdatePassword(this.passwordInfo))
      this.userMenuService.updatePassword(this.passwordInfo).subscribe(
        async (res) => {
          if (!res.isSuccess) {
            if (res.message === 'The password is not correct.') {
              res.message = `Incorrect old ${this.settings['PASSWORD_LABEL']}.`
            }
            this.error = {
              show: 'error',
              message: res.message,
              field: [1],
            }
          } else {
            this.error = {
              show: '',
              message: '',
              field: [],
            }
            this.notification.success('Success', `${this.settings['PASSWORD_LABEL']} Updated!`)
            this.passwordInfo = {
              userName: this.userData.userName,
              oldPassword: '',
              newPassword: '',
              confirmPassword: '',
            }
          }
        },
        (error) => {
          let msg = error.error.message
          if (msg === 'The password is not correct.') {
            ;((msg = `Incorrect old ${this.settings['PASSWORD_LABEL']}.`), (this.error.field = [1]))
          } else if (msg === 'Unable to Change Password, Please Check Parameters.') {
            msg = `Incorrect ${this.settings['PASSWORD_LABEL']}.`
            this.error.field = [1]
          } else if (msg === "Old password didn't matched.") {
            msg = `Old ${this.settings['PASSWORD_LABEL']} didn't match.`
          } else {
            this.error.field = [1, 2, 3]
          }

          ;((this.error.show = 'error'), (this.error.message = msg))
        },
      )
      this.passwordCondition = {
        condition1: false,
        condition2: false,
        condition3: false,
        condition4: false,
        condition5: false,
        condition6: false,
      }
    }
  }

  resetFields() {
    this.passwordInfo = {
      userName: this.userData.userName,
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
    this.passwordCondition = {
      condition1: false,
      condition2: false,
      condition3: false,
      condition4: false,
      condition5: false,
      condition6: false,
    }
  }
}

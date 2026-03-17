import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { Component, OnInit } from '@angular/core'
import { select, Store } from '@ngrx/store'
import * as Reducers from 'src/app/store/reducers'
import * as UserManagementActions from 'src/app/store/userManagement/actions'
import * as UserMenuActions from 'src/app/store/userMenu/actions'
//import * as UserActions from 'src/app/store/user/actions'
import { MiscFunctions } from 'src/app/misc/index'
//import store from 'store'
import * as moment from 'moment-timezone'
import { differenceInCalendarDays, setHours } from 'date-fns'
import { Permission } from 'src/app/services/permission'
import { LocalService } from 'src/app/services/local.service'

interface RoleDataItem {
  userTypeId: string
  userType: string
  description: string
}

@Component({
  standalone: false,
  selector: 'app-profile',
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.scss'],
})
export class EditProfileComponent implements OnInit {
  form: FormGroup
  userInfo: any = {
    userId: '',
    username: '',
    firstName: '',
    lastName: '',
    dob: '',
    mobile: '',
    title: '',
    badgeNumber: '',
    userRoleId: '',
    email: '',
  }
  error = {
    show: '',
    message: '',
    field: [],
  }
  roleList: RoleDataItem[] = []

  activityHistory = [
    {
      action: 'Update password',
      date: '05/01/2021 11:00:01',
    },
    {
      action: 'Logged in',
      date: '05/01/2021 10:20:01',
    },
  ]

  loading = false
  initLoading = true
  loadingMore = false
  isEditProfile = false

  /**
   *  This labelDisplay is to prevent the form or profile empty while updating
   */
  labelDisplay: any = {}
  minDate: Date
  settings = {}

  constructor(
    private ngstore: Store<any>,
    public misc: MiscFunctions,
    private fb: FormBuilder,
    public permission: Permission,
    private localService: LocalService,
  ) {
    this.form = fb.group({
      fname: ['', [Validators.required]],
      lname: ['', [Validators.required]],
      uname: ['', [Validators.required]],
      title: [''],
      badge: [''],
      phone: ['', [Validators.required]],
      dob: ['', [Validators.required]],
    })
    const currentYear = new Date().getFullYear()
    const currentmon = new Date().getMonth()
    const currentDay = new Date().getDate()
    this.minDate = new Date(currentYear - 18, currentmon, currentDay)
  }

  ngOnInit(): void {
    this.settings = this.permission.loginSettings()
    this.getRoleList()

    // this.ngstore.dispatch(new UserActions.LoadCurrentAccount())
    // this.ngstore.pipe(select(Reducers.loadCurrentAccount)).subscribe(state => {
    //   console.log(state)
    //   this.userInfo = {
    //     UserId: state.UserId,
    //     Username: state.Username,
    //     FirstName: state.FirstName,
    //     LastName: state.LastName,
    //     Dob: state.Dob ? moment(state.Dob).format('YYYY-MM-DD') : '',
    //     Mobile: this.misc.reformstring('', state.Mobile),
    //     Title: state.Title,
    //     BadgeNumber: state.BadgeNumber,
    //     UserRoleName: state.UserRoleName,
    //     EmailAddres: state.Username,
    //     UserRoleId: state.UserRoleId,
    //   }
    // })
    this.userInfo = JSON.parse(this.localService.getJsonValue('userInfo')).data
    this.userInfo.dob = this.userInfo.dob ? moment(this.userInfo.dob).format('YYYY-MM-DD') : ''
    this.userInfo.mobile = this.misc.reformstring('', this.userInfo.mobile)
    this.initLoading = false
  }

  disabledDate = (current: Date): boolean => {
    // Can not select days before today and today
    return differenceInCalendarDays(current, this.minDate) > 0
  }

  getRoleList() {
    this.ngstore.dispatch(new UserManagementActions.RoleList())
    this.ngstore.pipe(select(Reducers.getRoleList)).subscribe((state) => {
      this.roleList = state.Roles
    })
  }

  updateProfile() {
    this.error.field = []
    for (const i in this.form.controls) {
      this.form.controls[i].markAsDirty()
      this.form.controls[i].updateValueAndValidity()

      if (this.form.controls[i].invalid) {
        this.error.field.push(i)
      }
    }

    if (this.form.invalid) {
      this.error.show = 'error'
      this.error.message = 'Please input correct details.'
      return
    }

    this.error = {
      show: '',
      message: '',
      field: [],
    }

    this.labelDisplay = this.userInfo // clone userinfo
    this.ngstore.dispatch(new UserMenuActions.UpdateProfile(this.labelDisplay))
  }
}

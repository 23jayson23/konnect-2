import { Permission } from 'src/app/services/permission/index'
import { MiscFunctions } from 'src/app/misc/index'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { select, Store } from '@ngrx/store'
import { Component } from '@angular/core'
import { Router } from '@angular/router'
import * as UserActions from 'src/app/store/user/actions'
import * as Reducers from 'src/app/store/reducers'

@Component({
  selector: 'app-forgot-password-page',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordPage {
  form: FormGroup
  loading: boolean = false
  settings = {}
  constructor(
    private router: Router,
    private store: Store<any>,
    private fb: FormBuilder,
    private misc: MiscFunctions,
    private permission: Permission,
  ) {
    this.form = fb.group({
      email: [
        '',
        // [Validators.required, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')],
      ], //  Validators.minLength(4)
    })
    this.store.pipe(select(Reducers.getUser)).subscribe(state => {
      this.loading = state.loading
    })
  }

  ngOnInit() {
    this.settings = this.permission.loginSettings()
  }

  get email() {
    return this.form.controls.email
  }
  onSubmit() {
    this.email.markAsDirty()
    this.email.updateValueAndValidity()
    if (this.email.invalid) return
    const payload = {
      email: this.email.value,
    }
    this.store.dispatch(new UserActions.ForgotPassword(payload))
  }
}

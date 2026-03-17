import { Component, OnInit } from '@angular/core'
import { FormControl, FormGroup } from '@angular/forms'
import { MiscFunctions } from 'src/app/misc'
import { User } from '../../type'
import { NzModalService } from 'ng-zorro-antd/modal'

@Component({
  standalone: false,
  selector: 'app-edit',
  templateUrl: './edit.component.html',
  styleUrls: ['./edit.component.scss'],
})
export class EditComponent implements OnInit {
  data: User

  constructor(
    public misc: MiscFunctions,
    public modal: NzModalService,
  ) {}

  userDetails = new FormGroup({
    firstName: new FormControl(''),
    lastName: new FormControl(''),
    dateOfBirth: new FormControl(''),
    mobileNumber: new FormControl(''),
    ID: new FormControl(''),
    status: new FormControl(''),
  })

  ngOnInit(): void {
    this.loadUserdata()
  }

  loadUserdata() {
    this.userDetails.setValue({
      ...this.data,
    })
  }
}

import { Component, OnInit } from '@angular/core'
import { NzModalRef } from 'ng-zorro-antd/modal'
import { User } from 'src/app/pages/organization/tipping/type'
@Component({
  standalone: false,
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss'],
})
export class DialogComponent implements OnInit {
  data: User

  constructor(public modalRef: NzModalRef) {}

  ngOnInit(): void {
    console.log(this.data)
  }
}

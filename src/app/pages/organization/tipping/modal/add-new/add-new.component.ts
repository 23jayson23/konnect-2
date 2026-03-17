import { Component, OnInit, ViewEncapsulation } from '@angular/core'
import { NzModalService } from 'ng-zorro-antd/modal'
import { AntdModule } from 'src/app/antd.module'
import { MiscFunctions } from 'src/app/misc'

@Component({
  standalone: false,
  selector: 'app-add-new',
  templateUrl: './add-new.component.html',
  styleUrls: ['./add-new.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AddNewComponent implements OnInit {
  roleFilter = ''
  constructor(
    public misc: MiscFunctions,
    public modal: NzModalService,
  ) {}

  ngOnInit(): void {}
}

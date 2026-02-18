import { Injectable, Type } from '@angular/core'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  constructor(private readonly modal: NzModalService) {}

  openComponentModal<T, P extends Partial<T> = Partial<T>>(
    component: Type<T>,
    params?: P,
  ): NzModalRef<T> {
    return this.modal.create<T>({
      nzContent: component,
      nzComponentParams: params,
      nzFooter: null,
      nzMaskClosable: false,
      nzClosable: false,
      nzClassName: 'custom-modal',
    })
  }
}

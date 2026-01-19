import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core'
import { Voucher } from '../voucher/voucher.component'

@Component({
  selector: 'app-voucher-detail-modal',
  templateUrl: './voucher-detail-modal.component.html',
  styleUrls: ['./voucher-detail-modal.component.scss'],
})
export class VoucherDetailModalComponent implements OnInit, OnChanges {
  @Input() voucher: Voucher

  public statusClass = {
    available: 'status-available',
    redeemed: 'status-redeemed',
    cancelled: 'status-cancelled',
    expired: 'status-expired',
  }

  constructor() {}

  ngOnInit() {
    console.log('VoucherDetailModalComponent initialized with voucher:', this.voucher)
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log('VoucherDetailModalComponent voucher changed:', changes.voucher?.currentValue)
  }
}

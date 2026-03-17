import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core'
import { Voucher } from '../voucher/voucher.component'

@Component({
  standalone: false,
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

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges) {}
}

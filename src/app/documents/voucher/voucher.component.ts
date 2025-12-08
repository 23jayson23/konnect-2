import { Component, Input } from '@angular/core'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'

export interface Voucher {
  // Voucher display
  status: 'available' | 'redeemed' | 'cancelled' | 'expired'
  amount: string
  title: string
  transactionType: string
  // Modal display
  device?: string
  dateIssuance?: string
  sequenceNumber?: string
  validationNumber?: string
  validationNumberLeadingEdge?: string
  uniqueIdentifier?: string
  expirationDate?: string
}

@Component({
  selector: 'app-voucher',
  templateUrl: './voucher.component.html',
  styleUrls: ['./voucher.component.scss'],
})
export class VoucherComponent {
  public statusClass = {
    available: 'text-success',
    redeemed: 'text-primary',
    cancelled: 'text-danger',
    expired: 'text-warning',
  }

  @Input() voucher: Voucher

  constructor(public misc: MiscFunctions, private config: ConfigService) {}
}

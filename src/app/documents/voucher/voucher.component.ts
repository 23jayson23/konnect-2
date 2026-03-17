import { Component, Input, Output, EventEmitter } from '@angular/core'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'

export interface Voucher {
  // Regulatory Requirements - Display on card
  status: 'available' | 'redeemed' | 'cancelled' | 'expired'
  amount: string // (d) Alpha and numeric dollar amount
  amountWritten?: string // (d) Written dollar amount (e.g., "Two Hundred Dollars")
  title: string
  transactionType: string // (i) Transaction type

  // Regulatory Requirements - Modal display
  licenseeName?: string // (a) Licensee name
  licenseeCity?: string // (a) Licensee city
  licenseeState?: string // (a) Licensee state
  device?: string // (b) Gaming device number or printer station number
  dateIssuance?: string // (c) Date and time of issuance
  sequenceNumber?: string // (e) Sequence number
  validationNumber?: string // (f) Validation number
  validationNumberLeadingEdge?: string // (g) Second printing of validation number on leading edge
  uniqueIdentifier?: string // (h) Unique identifier (e.g., bar code)
  expirationDate?: string // (j) Expiration period or date
  voucherNumber?: string // For filtering by voucher number
}

@Component({
  standalone: false,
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
  @Output() voucherClick = new EventEmitter<Voucher>()

  constructor(
    public misc: MiscFunctions,
    private config: ConfigService,
  ) {}

  onVoucherClick(): void {
    this.voucherClick.emit(this.voucher)
  }
}

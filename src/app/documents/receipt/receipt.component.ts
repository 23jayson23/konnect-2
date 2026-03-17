import { Component, Input, OnInit } from '@angular/core'
import { MiscFunctions } from 'src/app/misc/index'
import { ConfigService } from 'src/app/services/config.service'

@Component({
  standalone: false,
  selector: 'app-receipt',
  templateUrl: './receipt.component.html',
  styleUrls: ['./receipt.component.scss'],
})
export class ReceiptComponent implements OnInit {
  @Input('dateTime') dateTime
  @Input('cashier') cashier
  @Input('createdby') createdby
  @Input('patronId') patronId
  @Input('patronFirstName') patronFirstName
  @Input('patronLastName') patronLastName
  @Input('amount') amount
  @Input('whole') whole
  @Input('decimal') decimal
  @Input('ticket') ticket
  @Input('method') method
  @Input('markerId') markerId
  metadata
  has_new_format: boolean = false
  constructor(
    public misc: MiscFunctions,
    private config: ConfigService,
  ) {
    this.metadata = this.config.getMetadataConfig()
  }
  ngOnInit(): void {
    this.has_new_format = this.metadata.client == 'ellis'
  }
}

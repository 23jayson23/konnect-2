import { NgModule } from '@angular/core'
import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { CustomersComponent } from './customers/customers.component'
import { SharedModule } from 'src/app/shared.module'
import { CustomerManagementRoutingModule } from './customer-management-routing.module'
import { CustomerComponent } from './customer/customer.component'
import { NgxPrintModule } from 'ngx-print'
import { ReceiptComponent } from 'src/app/documents/receipt/receipt.component'
import { NgxGaugeModule } from '@poldiwa/ngx-gauge'
import { PlayersPDFComponent } from 'src/app/documents/players/players.component'
import { PdfViewerModule } from 'ng2-pdf-viewer'
import { VoucherComponent } from 'src/app/documents/voucher/voucher.component'
import { VoucherDetailModalComponent } from 'src/app/documents/voucher-detail-modal/voucher-detail-modal.component'
@NgModule({
  declarations: [
    CustomersComponent,
    CustomerComponent,
    ReceiptComponent,
    VoucherComponent,
    VoucherDetailModalComponent,
    PlayersPDFComponent,
  ],
  imports: [
    CommonModule,
    CustomerManagementRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPrintModule,
    NgxGaugeModule,
    PdfViewerModule,
  ],
  providers: [DatePipe, CurrencyPipe, DecimalPipe],
})
export class CustomerManagementModule {}

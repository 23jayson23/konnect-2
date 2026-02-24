import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { CustomerComponent } from './customer/customer.component'
import { CustomersComponent } from './customers/customers.component'

const routes: Routes = [
  {
    path: '',
    component: CustomersComponent,
    data: { breadcrumb: 'Customers', title: 'Customers' },
  },
  {
    path: 'profile/:id',
    component: CustomerComponent,
    data: { breadcrumb: 'Profile', title: 'Profile' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerManagementRoutingModule {}

import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { RegistrationComponent } from './registration/registration.component'
import { SettlementComponent } from './settlement.component'

const routes: Routes = [
  {
    path: '',
    component: SettlementComponent,
    data: { title: 'Settlement' },
  },
  {
    path: 'registration',
    component: RegistrationComponent,
    data: { breadcrumb: 'Registration', title: 'Registration' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettlementRoutingModule {}

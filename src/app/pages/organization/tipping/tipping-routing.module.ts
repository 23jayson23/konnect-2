import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { TippingComponent } from './tipping.component'
import { AddNewComponent } from './modal/add-new/add-new.component'

const routes: Routes = [
  {
    path: '',
    component: TippingComponent,
    data: { title: 'Manage Employee Tips' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TippingRoutingModule {}

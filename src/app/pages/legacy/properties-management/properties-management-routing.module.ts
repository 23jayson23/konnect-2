import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { PropertiesManagementComponent } from './properties-management.component'

const routes: Routes = [
  {
    path: '',
    component: PropertiesManagementComponent,
    data: { title: 'program-management ' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PropertiesManagementRoutingModule {}

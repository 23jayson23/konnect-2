import { NgModule } from '@angular/core'
import { Routes, RouterModule } from '@angular/router'
import { PlayerDetailsComponent } from './player-details/player-details.component'
import { PlayersComponent } from './players/players.component'

const routes: Routes = [
  {
    path: 'customers',
    component: PlayersComponent,
    data: { breadcrumb: 'Customers', title: 'Customers' },
  },
  {
    path: 'customer-details/:id',
    component: PlayerDetailsComponent,
    data: { breadcrumb: 'Customer Details', title: 'Customer Details' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PlayerManagementRoutingModule {}

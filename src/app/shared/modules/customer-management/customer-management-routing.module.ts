import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { PlayerDetailsComponent } from './player-details/player-details.component'
import { PlayersComponent } from './players/players.component'

const routes: Routes = [
  {
    path: '',
    component: PlayersComponent,
    data: { breadcrumb: 'Customers', title: 'Customers' },
  },
  {
    path: 'profile/:id',
    component: PlayerDetailsComponent,
    data: { breadcrumb: 'Profile', title: 'Profile' },
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerManagementRoutingModule {}

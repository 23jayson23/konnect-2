import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared.module'
import { DashboardRouterModule } from './dashboard-routing.module'
import { WidgetsComponentsModule } from 'src/app/components/kit/widgets/widgets-components.module'
import { FormsModule } from '@angular/forms'
import { ChartistModule } from 'ng-chartist'
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common'
// dashboard
import { DashboardComponent } from 'src/app/pages/dashboard/dashboard.component'
import { DashboardTableComponent } from './dashboard-table/dashboard-table.component'

@NgModule({
  imports: [
    SharedModule,
    DashboardRouterModule,
    WidgetsComponentsModule,
    FormsModule,
    ChartistModule,
  ],
  declarations: [DashboardComponent, DashboardTableComponent],
  providers: [DatePipe, CurrencyPipe],
})
export class DashboardModule {}

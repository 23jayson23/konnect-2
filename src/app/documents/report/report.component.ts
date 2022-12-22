import { Component, Input, OnInit } from '@angular/core'

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements OnInit {
  @Input('report_title') report_title: any = ''
  @Input('report_data') report_data: any[]
  @Input('report_fields') report_fields: any[]
  @Input('report_total') report_total: any[]
  @Input('tot_arr') tot_arr: any[]
  @Input('dateHeader') dateHeader: any = ''
  @Input('agingHeader') agingHeader: any[]
  @Input('agingColumn') agingColumn: any[]
  @Input('agingCurrency') agingCurrency: any[]
  @Input('aging_overview') aging_overview: any[]
  @Input('agingSub') agingSub: any[]

  constructor() {}

  ngOnInit(): void {}
}

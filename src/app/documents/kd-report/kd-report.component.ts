import { Component, Input, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'app-kd-report',
  templateUrl: './kd-report.component.html',
  styleUrls: ['./kd-report.component.scss'],
})
export class KdReportComponent implements OnInit {
  @Input('report_title') report_title: any = ''
  @Input('report_data') report_data: any[]
  @Input('report_fields') report_fields: any[]
  @Input('report_total') report_total: any[]
  @Input('report_id') report_id: string = ''
  @Input('tot_arr') tot_arr: any[]
  @Input('dateHeader') dateHeader: any = ''
  @Input('agingHeader') agingHeader: any[]
  @Input('agingColumn') agingColumn: any[]
  @Input('agingCurrency') agingCurrency: any[]
  @Input('aging_overview') aging_overview: any[]
  @Input('agingSub') agingSub: any[]
  @Input('has_gt') has_gt: boolean = false
  @Input('gt_data') gt_data: any = ''
  @Input('version_number') version_number: any = ''
  @Input('doc_gen') doc_gen: any = ''
  @Input('selected_day') selected_day: any = ''
  @Input('period') period: any = ''
  @Input('accountIds') accountIds: any = ''
  @Input('accountIdsCount') accountIdsCount: any = ''

  constructor() {}

  ngOnInit(): void {}
}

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
  @Input('has_gt') has_gt: boolean = false
  @Input('has_gt_activity') has_gt_activity: boolean = false
  @Input('padding') padding: number = 0
  @Input('gt_cin') gt_cin: any = ''
  @Input('gt_cout') gt_cout: any = ''
  @Input('gt_cin_activity') gt_cin_activity: any = ''
  @Input('gt_cout_activity') gt_cout_activity: any = ''
  @Input('gt_beg_bal') gt_beg_bal: any = ''
  @Input('gt_end_bal') gt_end_bal: any = ''
  @Input('gt_adjustment_activity') gt_adjustment_activity: any = ''
  @Input('gt_withdrawals') gt_withdrawals: any = ''
  @Input('gt_deposits') gt_deposits: any = ''
  @Input('version_number') version_number: any = ''
  @Input('doc_gen') doc_gen: any = ''
  @Input('selected_day') selected_day: any = ''

  constructor() {}

  ngOnInit(): void {}
}

import { Component, Input, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'app-activity-log',
  templateUrl: './activity-log.component.html',
  styleUrls: ['./activity-log.component.scss'],
})
export class ActivityLogComponent implements OnInit {
  @Input('report_title') report_title: any = ''
  @Input('report_data') report_data: any[]
  @Input('report_fields') report_fields: any[]
  @Input('report_total') report_total: any[]
  @Input('tot_arr') tot_arr: any[]
  @Input('dateHeader') dateHeader: any = ''
  @Input('version_number') version_number: any = ''
  @Input('doc_gen') doc_gen: any = ''
  @Input('selected_day') selected_day: any = ''
  @Input('period') period: any = ''

  constructor() {}

  ngOnInit(): void {}
}

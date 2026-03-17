import { Component, Input, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements OnInit {
  @Input('report_title') report_title = ''
  @Input('report_data') report_data: any[] = []
  @Input('report_fields') report_fields: any[] = []
  @Input('report_total') report_total: any = null
  @Input('report_id') report_id = ''
  @Input('tot_arr') tot_arr: any[] = []
  @Input('dateHeader') dateHeader = ''
  @Input('has_gt') has_gt = false
  @Input('gt_data') gt_data: any = null
  @Input('cmsWithdrawalTotals') cmsWithdrawalTotals: any = null
  @Input('cmsDepositTotals') cmsDepositTotals: any = null
  @Input('version_number') version_number = ''
  @Input('doc_gen') doc_gen = ''
  @Input('period') period = ''
  @Input('aging_overview') aging_overview: any = null
  @Input('agingHeader') agingHeader: string[] = []
  @Input('agingColumn') agingColumn: string[] = []
  @Input('agingCurrency') agingCurrency: string[] = []
  @Input('agingSub') agingSub: string[] = []
  @Input('accountIds') accountIds: any = null
  @Input('accountIdsCount') accountIdsCount: any = null
  @Input('selected_day') selected_day: any = ''

  ngOnInit(): void {}

  getGrandTotalRow(): any[] {
    if (!this.gt_data || !this.report_fields) return []

    return this.report_fields.map((f) => this.gt_data[f.dataIndex || f.data] || '')
  }

  getGrandTotalColspan(): number {
    if (!this.gt_data || !this.report_fields) return this.report_fields?.length || 0

    const totalRow = this.getGrandTotalRow()
    const firstValIndex = totalRow.findIndex((v) => v !== '')
    return firstValIndex > 0 ? firstValIndex : this.report_fields.length
  }

  getGrandTotalValues(): string[] {
    if (!this.gt_data || !this.report_fields) return []

    const totalRow = this.getGrandTotalRow()
    const firstValIndex = totalRow.findIndex((v) => v !== '')
    return totalRow.slice(firstValIndex)
  }

  getAutoNote(): string | null {
    if (this.report_id === '17') {
      return '*Note: an unwagered balance should not accumulate when "pass-through" feature is enabled.'
    }
    return null
  }
}

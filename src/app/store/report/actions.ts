import { Action } from '@ngrx/store'

export const REPORT_WAGERING_BALANCE_SUMMARY_OVERALL = 'Get ReportWageringBalanceSummaryOverall'
export const REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_SUCCESSFUL =
  'Get ReportWageringBalanceSummaryOverall Successful'
export const REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_UNSUCCESSFUL =
  'Get ReportWageringBalanceSummaryOverall Unsuccessful'

export const REPORT_WAGERING_DETAILED_REPORT = 'Get ReportWageringDetailedReport'
export const REPORT_WAGERING_DETAILED_REPORT_SUCCESSFUL =
  'Get ReportWageringDetailedReport Successful'
export const REPORT_WAGERING_DETAILED_REPORT_UNSUCCESSFUL =
  'Get ReportWageringDetailedReport Unsuccessful'

export const REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT = 'Get ReportWageringBalanceSummaryAccount'
export const REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_SUCCESSFUL =
  'Get ReportWageringBalanceSummaryAccount Successful'
export const REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_UNSUCCESSFUL =
  'Get ReportWageringBalanceSummaryAccount Unsuccessful'

export const RESET = 'Reset'

/* wagering balance summary overall report */
export class ReportWageringBalanceSummaryOverall implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_OVERALL
  constructor(public payload: any) {}
}
export class ReportWageringBalanceSummaryOverallSuccess implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_SUCCESSFUL
  constructor(public data: any) {}
}
export class ReportWageringBalanceSummaryOverallUnSuccess implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_UNSUCCESSFUL
  constructor() {}
}

/* wagering detailed report */
export class ReportWageringDetailedReport implements Action {
  readonly type = REPORT_WAGERING_DETAILED_REPORT
  constructor(public payload: any) {}
}
export class ReportWageringDetailedReportSuccess implements Action {
  readonly type = REPORT_WAGERING_DETAILED_REPORT_SUCCESSFUL
  constructor(public data: any) {}
}
export class ReportWageringDetailedReportUnSuccess implements Action {
  readonly type = REPORT_WAGERING_DETAILED_REPORT_UNSUCCESSFUL
  constructor() {}
}

/* wagering balance summary account report */
export class ReportWageringBalanceSummaryAccount implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT
  constructor(public payload: any) {}
}
export class ReportWageringBalanceSummaryAccountSuccess implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_SUCCESSFUL
  constructor(public data: any) {}
}
export class ReportWageringBalanceSummaryAccountUnSuccess implements Action {
  readonly type = REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_UNSUCCESSFUL
  constructor() {}
}

export class Reset implements Action {
  readonly type = RESET
  constructor() {}
}

export type Actions =
  | ReportWageringBalanceSummaryOverall
  | ReportWageringBalanceSummaryOverallSuccess
  | ReportWageringBalanceSummaryOverallUnSuccess
  | ReportWageringDetailedReport
  | ReportWageringDetailedReportSuccess
  | ReportWageringDetailedReportUnSuccess
  | ReportWageringBalanceSummaryAccount
  | ReportWageringBalanceSummaryAccountSuccess
  | ReportWageringBalanceSummaryAccountUnSuccess
  | Reset

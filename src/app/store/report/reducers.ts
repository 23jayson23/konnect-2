import * as act from './actions'

export const initialState: object = {}

export function reducer(state = initialState, action: act.Actions): object {
  switch (action.type) {
    case act.RESET:
      return initialState //Always return the initial state
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL:
    case act.REPORT_WAGERING_DETAILED_REPORT:
    case act.REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT:
      return {
        ...state,
        loading: true,
      }
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_SUCCESSFUL:
    case act.REPORT_WAGERING_DETAILED_REPORT_SUCCESSFUL:
    case act.REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_SUCCESSFUL:
      return {
        ...state,
        ...action.data,
        loading: false,
        authorized: true,
      }
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_UNSUCCESSFUL:
    case act.REPORT_WAGERING_DETAILED_REPORT_UNSUCCESSFUL:
    case act.REPORT_WAGERING_BALANCE_SUMMARY_ACCOUNT_UNSUCCESSFUL:
      return {
        ...state,
        loading: false,
        authorized: false,
      }
    default:
      return state
  }
}

export const getReportWageringBalanceSummaryOverall = (state: any) => state
export const getReportWageringDetailedReport = (state: any) => state
export const getReportWageringBalanceSummaryAccount = (state: any) => state

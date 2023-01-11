import * as act from './actions'

export const initialState: object = {}

export function reducer(state = initialState, action: act.Actions): object {
  switch (action.type) {
    case act.RESET:
      return initialState //Always return the initial state
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL:
    case act.REPORT_WAGERING_DETAILED_REPORT:
    case act.REPORT_SETTLEMENT:
    case act.REPORT_LIMIT_ACTIVITY:
    case act.REPORT_FEE_ACTIVITY:
    case act.REPORT_PAYMENT_ACTIVITY:
    case act.REPORT_SCORING_FEES:
    case act.REPORT_PROGRAM_FEES:
    case act.REPORT_CWA_ENABLE_DISABLE:
    case act.REPORT_LIMIT_ADJUSTMENT:
    case act.REPORT_FEE:
    case act.REPORT_MT_SUMMARY:
    case act.REPORT_UNDERWRITING:
    case act.REPORT_CWA_DETAIL:
    case act.REPORT_CWA_ADJUSTMENT:
    case act.REPORT_PATRON_CWA_DETAILS:
    case act.REPORT_PROGRAM_MANAGEMENT_FEES:
    case act.REPORT_PATRON_LIABILITY:
    case act.REPORT_HISTORY:
    case act.REPORT_ACTIVITY_SUMMARY:
    case act.REPORT_GGR:
    case act.REPORT_PSR:
      return {
        ...state,
        loading: true,
      }
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_SUCCESSFUL:
    case act.REPORT_WAGERING_DETAILED_REPORT_SUCCESSFUL:
    case act.REPORT_SETTLEMENT_SUCCESSFUL:
    case act.REPORT_LIMIT_ACTIVITY_SUCCESSFUL:
    case act.REPORT_FEE_ACTIVITY_SUCCESSFUL:
    case act.REPORT_PAYMENT_ACTIVITY_SUCCESSFUL:
    case act.REPORT_SCORING_FEES_SUCCESSFUL:
    case act.REPORT_PROGRAM_FEES_SUCCESSFUL:
    case act.REPORT_CWA_ENABLE_DISABLE_SUCCESSFUL:
    case act.REPORT_LIMIT_ADJUSTMENT_SUCCESSFUL:
    case act.REPORT_FEE_SUCCESSFUL:
    case act.REPORT_MT_SUMMARY_SUCCESSFUL:
    case act.REPORT_UNDERWRITING_SUCCESSFUL:
    case act.REPORT_CWA_DETAIL_SUCCESSFUL:
    case act.REPORT_CWA_ADJUSTMENT_SUCCESSFUL:
    case act.REPORT_PATRON_CWA_DETAILS_SUCCESSFUL:
    case act.REPORT_PROGRAM_MANAGEMENT_FEES_SUCCESSFUL:
    case act.REPORT_PATRON_LIABILITY_SUCCESSFUL:
    case act.REPORT_HISTORY_SUCCESSFUL:
    case act.REPORT_ACTIVITY_SUMMARY_SUCCESSFUL:
    case act.REPORT_GGR_SUCCESSFUL:
    case act.REPORT_PSR_SUCCESSFUL:
      return {
        ...state,
        ...action.data,
        loading: false,
        authorized: true,
      }
    case act.REPORT_WAGERING_BALANCE_SUMMARY_OVERALL_UNSUCCESSFUL:
    case act.REPORT_WAGERING_DETAILED_REPORT_UNSUCCESSFUL:
    case act.REPORT_SETTLEMENT_UNSUCCESSFUL:
    case act.REPORT_LIMIT_ACTIVITY_UNSUCCESSFUL:
    case act.REPORT_FEE_ACTIVITY_UNSUCCESSFUL:
    case act.REPORT_PAYMENT_ACTIVITY_UNSUCCESSFUL:
    case act.REPORT_SCORING_FEES_UNSUCCESSFUL:
    case act.REPORT_PROGRAM_FEES_UNSUCCESSFUL:
    case act.REPORT_CWA_ENABLE_DISABLE_UNSUCCESSFUL:
    case act.REPORT_LIMIT_ADJUSTMENT_UNSUCCESSFUL:
    case act.REPORT_FEE_UNSUCCESSFUL:
    case act.REPORT_MT_SUMMARY_UNSUCCESSFUL:
    case act.REPORT_UNDERWRITING_UNSUCCESSFUL:
    case act.REPORT_CWA_DETAIL_UNSUCCESSFUL:
    case act.REPORT_CWA_ADJUSTMENT_UNSUCCESSFUL:
    case act.REPORT_PATRON_CWA_DETAILS_UNSUCCESSFUL:
    case act.REPORT_PROGRAM_MANAGEMENT_FEES_UNSUCCESSFUL:
    case act.REPORT_PATRON_LIABILITY_UNSUCCESSFUL:
    case act.REPORT_HISTORY_UNSUCCESSFUL:
    case act.REPORT_ACTIVITY_SUMMARY_UNSUCCESSFUL:
    case act.REPORT_GGR_UNSUCCESSFUL:
    case act.REPORT_PSR_UNSUCCESSFUL:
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
export const getReportSettlement = (state: any) => state
export const getReportLimitActivity = (state: any) => state
export const getReportPaymentActivity = (state: any) => state
export const getReportFeeActivity = (state: any) => state
export const getReportScoringFee = (state: any) => state
export const getReportProgramFee = (state: any) => state
export const getReportCWAEnableDisable = (state: any) => state
export const getReportLimitAdjustment = (state: any) => state
export const getReportFee = (state: any) => state
export const getReportMTSummary = (state: any) => state
export const getUnderwritingReport = (state: any) => state
export const getReportCwaDetail = (state: any) => state
export const getReportCwaAdjustment = (state: any) => state
export const getReportPatronCwaDetails = (state: any) => state
export const getProgManagementFeesReport = (state: any) => state
export const getReportHistory = (state: any) => state
export const getActivitySummary = (state: any) => state
export const getPatronLiability = (state: any) => state
export const getReportGGR = (state: any) => state
export const getReportPSR = (state: any) => state

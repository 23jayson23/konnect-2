import { Injectable } from '@angular/core'
import { Router } from '@angular/router'
import { Observable } from 'rxjs'
import { ReportFilterPayload } from 'src/app/store/report/actions'
import { ConfigService } from '../config.service'
import { CustomHttpService } from './../../services/custom-http.service'

type JSONValue = string | number | boolean | null | { [x: string]: JSONValue } | Array<JSONValue>

export type ReportAPIResponse<Item extends JSONValue> = {
  isSuccess: boolean
  message: string
  total: number
  data: Item
}

export type SAReportItem = {
  logId: string
  systemAlterationType: string
  systemAlterationLog: string
  dataValueBeforeAlteration: string
  dataValueAfterAlteration: string
  alterationOwner: string
  logTimeStamp: string
}

type FeeReportItem = {
  mobileNumber: string
  mobileDeviceId: string
  providerTransactionId: string
  fundingType: string
  institutionName: string
  wiNum: string
  accountNum: string
  timeStamp: string
  internalTranId: string
  gameTranId: string
  amount: string
  feeAmount: string
  chargedTo: string
  processedBy: string
}

type FeeReportTotal = {
  grandTotal: number
  feeTotal: number
}

export type FeeReportWithTotal = [...FeeReportItem[], FeeReportTotal]

export type PSCReportItem = {
  playerId: string
  firstName: string
  lastName: string
  prevStatus: string
  newStatus: string
  changeType: string
  timeStamp: string
  updateBy: string
}

@Injectable()
export class reportService {
  constructor(
    private http: CustomHttpService,
    private router: Router,
    private config: ConfigService,
  ) {}

  CMSDetails(data?): Observable<any> {
    let cms = this.config.getCMS()
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`dashboard/RetrieveCMSDetails`, {
      params: {
        ...params,
        filter: `CMS_CODE|${cms['code']}:CMS_VERSION|${cms['dashboardVersion']}:WALLET_ID|${cms['walletId']}`,
        startdate: '',
        enddate: '',
        sortColumn: '',
        sortType: '',
      },
    })
  }

  getReportWageringBalanceSummaryOverall(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WageringBalanceSummaryOverall`, {
      params,
    })
  }
  getReportWageringDetailedReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WageringDetailedReportPerAccount`, {
      params,
    })
  }
  getReportWageringBalanceSummaryAccount(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WageringBalanceSummaryPerAccount`, {
      params,
    })
  }
  getReportPlayerAccountSummary(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/PlayerAccountSummary`, {
      params,
    })
  }
  getReportPlayerAccountDetailed(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/PlayerAccountDetails`, {
      params,
    })
  }
  getReportLiability(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/LiabilityReports`, {
      params,
    })
  }
  getReportLiabilityNew(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    let url =
      data.payload.type == 'DETAILED'
        ? 'InternalReport/LiabilityReports'
        : 'InternalReport/LiabilitySummaryReports'
    return this.http.getv2(url, {
      params: {
        ...params,
        enddate: data.payload.type == 'DETAILED' ? params.enddate : '',
      },
    })
  }
  getReportCSD(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/CashierDetailedReports`, {
      params,
    })
  }

  parseDefaultPayload(data: ReportFilterPayload) {
    let date = new Date()
    let options = data.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return {
      filter: options ? options.filter : '',
      value: options ? options.value : '',
      startdate: options ? options.startdate : '1970-1-1',
      enddate: options ? options.enddate : enddate,
      page: data.page || 1,
      limit: data.limit || 10,
      sortColumn: data.sortColumn || '',
      sortType: data.sortType || 'DESC',
      programId: data.programId || '',
    }
  }

  getReportSA(payload: ReportFilterPayload) {
    const params = this.parseDefaultPayload(payload)
    return (this.http.getv2(`InternalReport/SystemAlterationLog`, {
      params,
    }) as any) as Observable<ReportAPIResponse<SAReportItem[]>>
  }

  getReportWATDetail(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WatDetailReport`, {
      params,
    })
  }
  getReportWATSummaryGaming(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WatSummaryReportByGamingArea`, {
      params,
    })
  }
  getReportWATSummaryOverall(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WatSummaryReportOverall`, {
      params,
    })
  }
  getReportUserAccessLogs(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/UserAccessLogs`, {
      params,
    })
  }
  getReportEL(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/DataAlterationLog`, {
      params,
    })
  }
  getTransactionSessionReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/TransactionSessionReport`, {
      params: {
        ...params,
        sortColumn: 'accountId',
      },
    })
  }
  getPatronInfoReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/PatronInfoSessionReport`, {
      params: {
        ...params,
        sortColumn: params.sortColumn || 'accountId',
      },
    })
  }
  getPlayerSessionSearch(data?): Observable<any> {
    let options = data.payload.options
    let filter = options ? options.filter : ''
    let query = options ? options.value : ''
    let page = data.payload.page
    let limit = data.payload.limit
    return this.http.getv2(`Search/SearchPatronInfoSession`, {
      params: {
        query,
        filter,
        page,
        limit,
      },
    })
  }
  getPlayerActivityReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    let url =
      data.payload.type == 'DAILY_REPORT'
        ? 'InternalReport/ActivityReports'
        : data.payload.type == 'SUMMARY'
        ? 'InternalReport/ActivitySummaryReports'
        : data.payload.type == 'DETAILED'
        ? 'InternalReport/DetailedPlayerActivityReports'
        : 'InternalReport/ConsolidatedPlayerActivityReports'
    return this.http.getv2(url, {
      params: {
        ...params,
        enddate:
          data.payload.type == 'DETAILED' || data.payload.type == 'CONSOLIDATED'
            ? params.enddate
            : '',
      },
    })
  }
  getReportWatInRecon(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WatInReconReport`, {
      params,
    })
  }
  getReportWatOutRecon(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/WatOutReconReport`, {
      params,
    })
  }
  getReportFailedTransactions(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/FailedTransactionReport`, {
      params,
    })
  }

  getReportSystemErrorsandExceptions(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/SystemErrorAndExceptionReport`, {
      params,
    })
  }
  getPlayerStatusReport(payload: ReportFilterPayload): Observable<any> {
    const params = this.parseDefaultPayload(payload)
    return this.http.getv2(`internalReport/PlayerStatusChangeReport`, {
      params,
    }) as Observable<ReportAPIResponse<PSCReportItem>>
  }
  getReportAuditTrail(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/AuditTrailReport`, {
      params,
    })
  }
  getLimitActivityReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/LimitActivityReport`, {
      params,
    })
  }
  getReportCME(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    let date = new Date()
    let startdate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/CashlessMonthEndReconReport`, {
      params: {
        ...params,
        startdate: data.payload.options?.startdate || startdate,
        enddate: '',
      },
    })
  }
  getCashierTransactionReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/CashierTransactionReports`, {
      params,
    })
  }

  getCashierSummaryReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/CashierSummaryReports`, {
      params,
    })
  }

  getExceededDailyTransferReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/ExceededDailyTransferReport`, {
      params,
    })
  }
  returnCheck(data?): Observable<any> {
    return this.http.postv2(`Dashboard/cancel/pending/payment`, data)
  }
  processCheck(id, data?): Observable<any> {
    return this.http.postv2(`Dashboard/PostPendingCheckPayment/${id}`, data)
  }
  getCashierAdjustmentReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/CashierAdjustmentReport`, {
      params,
    })
  }
  getKODCustomerActivityReport(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/CustomerActivityReport`, {
      params,
    })
  }
  getPlayerActivityHistory(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`Patron/PlayerActivityHistory/${data.payload.options.PatronId}`, {
      params,
    })
  }

  //Koin Direct Reports
  getTransactionActivityReports(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`Internalreport/TransactionActivityReport`, {
      params,
    })
  }
  getVoucherTransaction(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/VoucherTransactionReports`, {
      params,
    })
  }

  getFeeReports(payload: ReportFilterPayload): Observable<any> {
    const params = this.parseDefaultPayload(payload)
    return this.http.getv2(`Internalreport/FeeReport`, {
      params,
    }) as Observable<ReportAPIResponse<FeeReportWithTotal>>
  }

  getPlayerVouchers(data?): Observable<any> {
    const params = this.parseDefaultPayload(data.payload)
    return this.http.getv2(`InternalReport/V2/VoucherTransactionReports`, {
      params: {
        ...params,
        playerCardNumber: data.payload.options?.playerCardNumber || '',
      },
    })
  }
}

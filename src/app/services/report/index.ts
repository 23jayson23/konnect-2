import { CustomHttpService } from './../../services/custom-http.service'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpClient } from '@angular/common/http'
import store from 'store'
import { environment } from './../../../environments/environment'
import { Router } from '@angular/router'

@Injectable()
export class reportService {
  constructor(private http: CustomHttpService, private router: Router) {}

  getReportWageringBalanceSummaryOverall(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WagerinBalanceSummaryOverall`, {
      params: {
        filter: options ? options.filter : '',
        value: options ? options.value : '',
        startdate: options ? options.startdate : '1970-1-1',
        enddate: options ? options.enddate : enddate,
        page: data.payload.page,
        limit: data.payload.limit,
      },
    })
  }
  getReportWageringDetailedReport(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WageringDetailedReportPerAccount`, {
      params: {
        filter: options ? options.filter : '',
        value: options ? options.value : '',
        startdate: options ? options.startdate : '1970-1-1',
        enddate: options ? options.enddate : enddate,
        page: data.payload.page,
        limit: data.payload.limit,
      },
    })
  }
  getReportSettlement(data?): Observable<any> {
    return this.http.postv2(`dashboard/Settlement`, {
      filter: data.payload.options.filter || '',
      value: data.payload.options.value || '',
      startdate: data.payload.options.startdate || '',
      enddate: data.payload.options.enddate || '',
      page: data.payload.page,
      limit: data.payload.limit,
    })
  }
  getReportLimitActivity(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(
        `Dashboard/Report/Search/LimitActivity${params}`,
        data.payload.options,
      )
    } else {
      return this.http.getv2(`Dashboard/Report/LimitActivity${params}`)
    }
  }
  getReportFeeActivity(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/Report/Search/FeeActivity${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/Report/FeeActivity${params}`)
    }
  }
  getReportPaymentActivity(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      if (data.payload.api == 'All') data.payload.api = 'Search/PaymentActivity'
      else data.payload.api = 'Payment/Search/' + data.payload.api
      return this.http.postv2(`Dashboard/Report/${data.payload.api}${params}`, data.payload.options)
    } else {
      if (data.payload.api == 'All') data.payload.api = 'PaymentActivity'
      else data.payload.api = 'Payment/' + data.payload.api
      return this.http.getv2(`Dashboard/Report/${data.payload.api}${params}`)
    }
  }
  getReportScoringFee(data?): Observable<any> {
    // if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    return this.http.getv2(`Dashboard/Report/ScoringFeeActivity`)
  }
  getReportProgramFee(data?): Observable<any> {
    // if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    return this.http.getv2(`Dashboard/Report/ProgramFeeActivity`)
  }
  getAgingReport(data, agingBy): Observable<any> {
    return this.http.getv2(
      `Dashboard/${
        agingBy == 'm'
          ? 'MonthlyAgingReport'
          : agingBy == 'w'
          ? 'AgingReport'
          : 'MarkerOriginationDate'
      }/${data}`,
    )
  }
  getAgingPlayerDetails(data?): Observable<any> {
    let params = `/${data.date}`
    if (data.id) params += `/${data.id}`
    let api =
      `Dashboard/${data.type == 'o' ? 'OriginationDateAgingDetails' : 'AgingSummary'}` + params
    return this.http.getv2(api)
  }
  getReportCWAEnableDisable(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    let api = `Dashboard/SearchEnableDisableReport${params}`
    if (data.payload.options) {
      return this.http.postv2(api, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/CWAEnableDisableReport${params}`)
    }
  }
  getReportLimitAdjustment(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchLimitAdjustment${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/GetLimitAdjustment${params}`)
    }
  }
  getReportFee(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchMTFees${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/GetMTFees${params}`)
    }
  }
  getReportMTSummary(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(
        `Dashboard/SearchMarkertraxSummaryReport${params}`,
        data.payload.options,
      )
    } else {
      return this.http.getv2(`Dashboard/GetMarkertraxSummaryReport${params}`)
    }
  }
  getReportUnderwriting(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchPlayerUnderwriting${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/GetPlayerUnderWriting${params}`)
    }
  }
  getReportCwaDetail(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchMTXDetailReport${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/MTXDetailReport${params}`)
    }
  }
  getReportCwaAdjustment(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchAdjustment${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/Adjusments${params}`)
    }
  }
  getPatronCwaDetails(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    let d = data.payload.options
    if (data.payload.options) {
      return this.http.postv2(
        `Dashboard/SearchPatronCWADetailReport${params}`,
        data.payload.options,
      )
    } else {
      return this.http.getv2(
        `Dashboard/PatronCWADetailsReport/${data.payload.startdate}/${data.payload.enddate}/${params}`,
      )
    }
  }
  returnCheck(data?): Observable<any> {
    return this.http.postv2(`Dashboard/cancel/pending/payment`, data)
  }
  processCheck(id, data?): Observable<any> {
    return this.http.postv2(`Dashboard/PostPendingCheckPayment/${id}`, data)
  }
  getProgManagementFeesReport(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    let d = data.payload.options
    // if (data.payload.options) {
    // return data.payload.no_pentest ?  this.http.postv2(`Dashboard/SearchAdjustment${params}`, data.payload.options)
    return this.http.getv2(`Dashboard/pmfV2/${d.startdate}/${d.enddate}`)
    // } else {
    //   return data.payload.no_pentest ?  this.http.getv2(`Dashboard/pmfV2`)
    // }
  }
  // releaseVersion(): Observable<any> {
  //   return this.http.get(`Dashboard/Latest/Build`)
  // }
  getPatronLiability(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchMTXLiabilityReport${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/MTXLiabilityReport${params}`)
    }
  }

  getReportHistory(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/SearchAllHistoryReport${params}`, data.payload.options)
    } else {
      return this.http.getv2(`Dashboard/MTXAllHistoryReport${params}`)
    }
  }

  getActivitySummary(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    let d = data.payload.options
    if (data.payload.options) {
      //   return data.payload.no_pentest ?  this.http.getv2(`Dashboard/SearchActivitySummaryReport/${d.startdate}/${d.enddate}${params}`)
      return this.http.postv2(
        `Dashboard/SearchActivitySummaryReport${params}`,
        data.payload.options,
      )
    } else {
      return this.http.getv2(
        `Dashboard/MTXActivitySummaryReport/${d.startdate}/${d.enddate}${params}`,
      )
    }
  }

  getReportGGR(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.postv2(`Dashboard/Report/GrossGamingRevenue${params}`, data.payload.options)
    } else {
      return this.http.postv2(`Dashboard/Report/GrossGamingRevenue${params}`, {})
    }
  }
  getReportPSR(data?): Observable<any> {
    let params = ''
    if (data.payload) params = `/${data.payload.limit}/${data.payload.page}`
    if (data.payload.options) {
      return this.http.post(`Dashboard/SearchPlayerSummaryReport${params}`, data.payload.options)
    } else {
      return this.http.post(`Dashboard/SearchPlayerSummaryReport${params}`, {})
    }
  }
}

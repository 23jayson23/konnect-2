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
    return this.http.getv2(`InternalReport/WageringBalanceSummaryOverall`, {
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
  getReportWageringBalanceSummaryAccount(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WageringBalanceSummaryPerAccount`, {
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
  getReportPlayerAccountSummary(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/PlayerAccountSummary`, {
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
  getReportPlayerAccountDetailed(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/PlayerAccountDetails`, {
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
  getReportLiability(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/LiabilityReports`, {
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
  getReportCSD(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/CashierSummaryReports`, {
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
  getReportSA(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/SystemAlterationLog`, {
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
  getReportWATDetail(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WatDetailReport`, {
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
  getReportWATSummaryGaming(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WatSummaryReportByGamingArea`, {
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
  getReportWATSummaryOverall(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/WatSummaryReportOverall`, {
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
  getReportUserAccessLogs(data?): Observable<any> {
    let date = new Date()
    let options = data.payload.options
    let enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    return this.http.getv2(`InternalReport/UserAccessLogs`, {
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
  returnCheck(data?): Observable<any> {
    return this.http.postv2(`Dashboard/cancel/pending/payment`, data)
  }
  processCheck(id, data?): Observable<any> {
    return this.http.postv2(`Dashboard/PostPendingCheckPayment/${id}`, data)
  }
}

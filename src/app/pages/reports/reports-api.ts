import { Injectable } from '@angular/core'
import { CustomHttpService } from 'src/app/services/custom-http.service'

export interface IReportPayload {
  limit: number
  page: number
  filter: string
  value: string
  startdate: string
  enddate: string
  sortColumn: string
  sortType: string
}

@Injectable({
  providedIn: 'root',
})
export class ReportApi {
  constructor(private http: CustomHttpService) {}

  apiCall(api: string, params: IReportPayload) {
    if (!params.startdate) params.startdate = '1970-1-1'
    if (!params.enddate) {
      let date = new Date()
      params.enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    }
    return this.http.getv2(api, { params })
  }
}

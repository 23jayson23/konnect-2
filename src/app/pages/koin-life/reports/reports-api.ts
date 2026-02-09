import { Injectable } from '@angular/core'
import { CustomHttpService } from 'src/app/services/custom-http.service'

export interface IReportPayload {
  limit: number
  page: number
  filter: string
  value: string
  startdate?: string
  enddate?: string
  date?: string
  sortColumn: string
  sortType: string
  programId: string
}

@Injectable({
  providedIn: 'root',
})
export class ReportApi {
  constructor(private http: CustomHttpService) {}

  apiCall(api: string, params: IReportPayload) {
    // For single date reports, use 'date' parameter only
    if (!params.date) {
      if (!params.startdate) params.startdate = '1970-1-1'
      if (!params.enddate) {
        let date = new Date()
        params.enddate = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
      }
    }
    return this.http.getv2(api, { params })
  }
}

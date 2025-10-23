import { BehaviorSubject, Subject } from 'rxjs'
import * as moment from 'moment'

export class ReportDate {
  _cutOffStartTime: Subject<any> = new BehaviorSubject<any>('')
  _cutOffEndTime: Subject<any> = new BehaviorSubject<any>('')

  constructor() {}

  setTime({ cutOffStartTime = '', cutOffEndTime = '' }) {
    this._cutOffStartTime.next(cutOffStartTime)
    this._cutOffEndTime.next(cutOffEndTime)
  }

  getTime(rt) {
    let start, end
    this._cutOffStartTime.asObservable().subscribe(data => {
      start = data
    })
    this._cutOffEndTime.asObservable().subscribe(data => {
      end = data
    })

    if (rt == 'CalendarDay') {
      start = '00:00:00'
      end = '23:59:59'
    }

    return { start, end }
  }

  cutOffDate(startDate: any = '', endDate: any = '', reportTime: string = '') {
    let { start, end } = this.getTime(reportTime)
    if (!startDate) {
      return { start: '', end: '' }
    }
    startDate = moment(startDate).format('MMMM-DD-YYYY')
    if (!endDate) {
      endDate = moment(startDate).format('MMMM-DD-YYYY')
    }

    if (end < start) {
      endDate = moment(endDate)
        .add(1, 'd')
        .format('MMMM-DD-YYYY')
    }
    return { start: `${startDate} ${start}`, end: `${endDate} ${end}` }
  }
}

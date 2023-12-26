import { BehaviorSubject, Observable, Subject } from 'rxjs'

export class ReportDate {
  _cutOffStartTime: Subject<any> = new BehaviorSubject<any>('')
  _cutOffEndTime: Subject<any> = new BehaviorSubject<any>('')

  constructor() {}

  setTime({ cutOffStartTime = '', cutOffEndTime = '' }) {
    this._cutOffStartTime.next(cutOffStartTime)
    this._cutOffEndTime.next(cutOffEndTime)
  }

  getTime() {
    let start, end
    this._cutOffStartTime.asObservable().subscribe(data => {
      start = data
    })
    this._cutOffEndTime.asObservable().subscribe(data => {
      end = data
    })
    return { start, end }
  }

  cutOffDate(startDate: any = '', endDate: any = '') {
    let { start, end } = this.getTime()
    console.log({ start: `${startDate} ${start}`, end: `${endDate} ${end}` })
    return { start: `${startDate} ${start}`, end: `${endDate} ${end}` }
  }

  // cutOffDateSummary(startDate, endDate) {

  // }
}

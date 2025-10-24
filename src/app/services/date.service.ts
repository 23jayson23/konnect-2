import { BehaviorSubject } from 'rxjs'
import * as moment from 'moment'
import { Injectable } from '@angular/core'

@Injectable({ providedIn: 'root' })
export class ReportDate {
  private cutOffStartTime = new BehaviorSubject<string>('00:00:00')
  private cutOffEndTime = new BehaviorSubject<string>('00:00:00')

  constructor() {
    const saved = localStorage.getItem('cutoff')
    if (saved) {
      const { cutOffStartTime, cutOffEndTime } = JSON.parse(saved)
      this.cutOffStartTime.next(cutOffStartTime)
      this.cutOffEndTime.next(cutOffEndTime)
    }
  }

  setTime({ cutOffStartTime = '00:00:00', cutOffEndTime = '00:00:00' }): void {
    this.cutOffStartTime.next(cutOffStartTime)
    this.cutOffEndTime.next(cutOffEndTime)
    localStorage.setItem('cutoff', JSON.stringify({ cutOffStartTime, cutOffEndTime }))
  }

  getTime(reportType?: string): { start: string; end: string } {
    let start = this.cutOffStartTime.getValue()
    let end = this.cutOffEndTime.getValue()

    if (reportType === 'CalendarDay') {
      start = '00:00:00'
      end = '23:59:59'
    }

    return { start, end }
  }

  cutOffDate(startDate = '', endDate = '', reportType = ''): { start: string; end: string } {
    const { start, end } = this.getTime(reportType)

    if (!startDate) return { start: '', end: '' }

    const startMoment = moment(startDate)
    let endMoment = endDate ? moment(endDate) : moment(startDate)

    if (moment(end, 'HH:mm:ss').isBefore(moment(start, 'HH:mm:ss'))) {
      endMoment = endMoment.add(1, 'day')
    }

    return {
      start: `${startMoment.format('MMMM-DD-YYYY')} ${start}`,
      end: `${endMoment.format('MMMM-DD-YYYY')} ${end}`,
    }
  }
}

import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { shareReplay } from 'rxjs/operators'
import { getBreadCrumbData } from './config'

@Injectable({
  providedIn: 'root',
})
export class BreadCrumbService {
  private breadcrumbData$ = new BehaviorSubject<any[]>(
    JSON.parse(JSON.stringify(getBreadCrumbData)),
  )

  constructor() {}

  getMenuData(): Observable<any[]> {
    return this.breadcrumbData$.pipe(shareReplay(1))
  }

  updateBreadcrumbTitle(url: string, title: string): void {
    const data = JSON.parse(JSON.stringify(getBreadCrumbData))
    this.updateTitleRecursive(data, url, title)
    this.breadcrumbData$.next(data)
  }

  private updateTitleRecursive(data: any[], url: string, title: string): boolean {
    for (const item of data) {
      if (item.hasWildCard && url.includes(item.url)) {
        item.title = title
        return true
      }
      if (item.children && this.updateTitleRecursive(item.children, url, title)) {
        return true
      }
    }
    return false
  }
}

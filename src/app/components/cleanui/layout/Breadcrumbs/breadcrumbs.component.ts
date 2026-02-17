import { Component, OnDestroy, OnInit } from '@angular/core'
import { NavigationStart, Router } from '@angular/router'
import { Store } from '@ngrx/store'
import { reduce } from 'lodash'
import { merge, Subject } from 'rxjs'
import { filter, takeUntil, tap, withLatestFrom } from 'rxjs/operators'
import { BreadCrumbService } from 'src/app/services/breadcrumb'

@Component({
  selector: 'cui-breadcrumbs',
  templateUrl: './breadcrumbs.component.html',
  styleUrls: ['./breadcrumbs.component.scss'],
})
export class BreadcrumbsComponent implements OnInit, OnDestroy {
  breadCrumbData: any[]
  breadcrumbs: any[]
  private destroy$ = new Subject<void>()

  constructor(
    private breadcrumbService: BreadCrumbService,
    private store: Store<any>,
    private router: Router,
  ) {}

  ngOnInit() {
    const menuData$ = this.breadcrumbService.getMenuData().pipe(
      tap(breadCrumbData => {
        this.breadCrumbData = breadCrumbData
        this.generateBreadcrumbs(this.router.url)
      }),
    )

    const navigation$ = this.router.events.pipe(
      filter(event => event instanceof NavigationStart),
      withLatestFrom(menuData$),
      tap(([event]: [NavigationStart, any]) => {
        this.generateBreadcrumbs(event.url ? event.url : null)
      }),
    )

    merge(menuData$, navigation$)
      .pipe(takeUntil(this.destroy$))
      .subscribe()
  }

  ngOnDestroy() {
    this.destroy$.next()
    this.destroy$.complete()
  }

  generateBreadcrumbs(event: any) {
    console.log(this.breadCrumbData)
    this.breadcrumbs = this.getPath(this.breadCrumbData, event).reverse()
  }

  getPath(data: any[], url: string, parents = []) {
    const items = reduce(
      data,
      (result: any, entry: any) => {
        if (result.length) {
          return result
        }
        if (entry.url === url) {
          return [entry].concat(parents)
        }

        if (entry.hasWildCard && url.includes(entry.url)) {
          return [entry].concat(parents)
        }

        if (entry.children) {
          const nested = this.getPath(entry.children, url, [entry].concat(parents))
          if (nested.length > 0 && nested[0] !== false) {
            return nested
          }
        }
        return result
      },
      [],
    )
    return items.length > 0 ? items : [false]
  }
}

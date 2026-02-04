import { Injectable } from '@angular/core'
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  Route,
} from '@angular/router'
import { AccessKey, Permission } from 'src/app/services/permission'
import { PermissionGuard } from './permission.guard'

/**
 * Permission Redirect Guard - Intelligently redirects to first accessible child route
 * Automatically extracts permissions from child routes - no manual configuration needed
 *
 * Simple usage on parent routes:
 * {
 *   path: 'employees',
 *   canActivate: [PermissionRedirectGuard],
 *   component: EmployeesComponent,
 *   children: [
 *     {
 *       path: 'users',
 *       component: UsersComponent,
 *       canActivate: [PermissionGuard],
 *       data: { permission: { module: 'organization:users', access: 'R' } }
 *     },
 *     ...
 *   ]
 * }
 */
@Injectable({
  providedIn: 'root',
})
export class PermissionRedirectGuard implements CanActivate {
  constructor(private permissionService: Permission, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Extract child routes with permissions
    const childRoutes = this.getChildRoutesWithPermissions(route)

    // If no children with permissions, allow access
    if (childRoutes.length === 0) {
      return true
    }

    // Find accessible routes (user has at least read access)
    const accessibleRoutes = childRoutes.filter(child =>
      this.permissionService.hasAccessToMenu(child.permission.module, child.permission.access),
    )

    // If no accessible routes, redirect to dashboard
    if (accessibleRoutes.length === 0) {
      this.router.navigate(['/organization/dashboard'])
      return false
    }

    // Check if user is trying to access a child route that they don't have permission for
    const currentChild = state.url.split('/').pop()
    const isAccessingChildRoute = childRoutes.some(child => child.path === currentChild)
    const isAccessingForbiddenChild =
      isAccessingChildRoute && !accessibleRoutes.some(child => child.path === currentChild)

    if (isAccessingForbiddenChild || !isAccessingChildRoute) {
      // Build the full path by getting the parent path and appending the first accessible route
      const parentPath =
        state.url
          .split('/')
          .slice(0, -1)
          .join('/') || '/'
      const redirectUrl = `${parentPath}/${accessibleRoutes[0].path}`
      this.router.navigateByUrl(redirectUrl)
    }

    return true
  }

  /**
   * Extract child routes that have permission guards with permission data
   */
  private getChildRoutesWithPermissions(
    route: ActivatedRouteSnapshot,
  ): Array<{
    path: string
    permission: { module: string; access: AccessKey }
  }> {
    return (route.routeConfig?.children || [])
      .filter(
        child =>
          child.path &&
          child.path !== '' &&
          child.data?.permission &&
          child.canActivate?.some(
            guard => guard instanceof PermissionGuard || guard === PermissionGuard,
          ),
      )
      .map(child => ({
        path: child.path!,
        permission: child.data!.permission,
      }))
  }
}

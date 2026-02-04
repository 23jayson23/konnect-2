import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router'
import { Permission } from 'src/app/services/permission'

/**
 * Permission Guard - Checks if user has required permissions to access a route
 *
 * Usage in routes:
 * {
 *   path: 'employees',
 *   canActivate: [PermissionGuard],
 *   data: { permission: { module: 'organization:users', access: 'R' } },
 *   ...
 * }
 *
 * or with multiple module options (requires at least one):
 * data: { permission: { module: ['organization:users', 'organization:groups'], access: 'R' } }
 */
@Injectable({
  providedIn: 'root',
})
export class PermissionGuard implements CanActivate {
  constructor(private permissionService: Permission, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const permissionConfig = route.data['permission']

    // If no permission config, allow access (route doesn't require permission check)
    if (!permissionConfig) {
      return true
    }

    const { module, access = 'R' } = permissionConfig

    // Support array of modules (OR logic - require at least one)
    if (Array.isArray(module)) {
      const hasAccess = module.some(m => this.permissionService.hasAccessToMenu(m, access))
      if (!hasAccess) {
        this.router.navigate(['/organization/dashboard'])
        return false
      }
      return true
    }

    // Single module permission check
    if (!this.permissionService.hasAccessToMenu(module, access)) {
      console.warn(`Access denied to ${module} with access ${access}`)
      this.router.navigate(['/organization/dashboard'])
      return false
    }

    return true
  }
}

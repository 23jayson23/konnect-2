import { Injectable } from '@angular/core'
import { StorageService } from './storage.service'

@Injectable({
  providedIn: 'root',
})
export class LocalService {
  constructor(private storageService: StorageService) {}

  // Set the json data to local storage
  setJsonValue(key: string, value: any) {
    try {
      this.storageService.secureStorage.setItem(key, value)
    } catch (e) {
      // Key not yet initialized (e.g. called before login completes).
      console.warn('LocalService.setJsonValue: storage not ready.', e)
    }
  }

  // Get the json value from local storage
  getJsonValue(key: string) {
    try {
      return this.storageService.secureStorage.getItem(key)
    } catch {
      // Key not initialized (page refresh without re-login) — treat as not present.
      return null
    }
  }

  // Clear specific key
  removeJsonValue(key: string) {
    try {
      this.storageService.secureStorage.removeItem(key)
    } catch (e) {
      console.warn('LocalService.removeJsonValue: storage not ready.', e)
    }
  }

  // Clear the local storage (does not require the key — uses localStorage.clear() directly)
  clearToken() {
    return this.storageService.secureStorage.clear()
  }

  // Clear login essentials
  clearLoginCache() {
    this.removeJsonValue('settings')
    this.removeJsonValue('login_type')
  }
}

import { Injectable } from '@angular/core'
import SecureStorage from 'secure-web-storage'
import { SHA256, AES, Utf8, PBKDF2, Hex } from 'crypto-es'

const SALT_KEY = '_ls_salt'
const PBKDF2_ITERATIONS = 310_000
const KEY_SIZE = 8 // 8 × 32-bit words = 256 bits

// The derived key is cached in sessionStorage so it survives page reloads
// (including dev hot-reloads) but is automatically wiped when the tab closes.
const SESSION_KEY = '_dk'

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private _derivedKey: string | null = null

  constructor() {
    // Restore the derived key from sessionStorage if available (e.g. after a
    // page reload or dev hot-reload). sessionStorage is scoped to the tab and
    // cleared automatically when the tab/browser closes.
    const cached = sessionStorage.getItem(SESSION_KEY)
    if (cached) {
      this._derivedKey = cached
    }
  }

  initializeKey(password: string): void {
    // Skip the expensive PBKDF2 derivation if the key is already initialized
    if (this._derivedKey) {
      return
    }

    let saltHex = localStorage.getItem(SALT_KEY)

    if (!saltHex) {
      const saltBytes = new Uint8Array(16)
      crypto.getRandomValues(saltBytes)
      saltHex = Array.from(saltBytes, (b) => b.toString(16).padStart(2, '0')).join('')
      localStorage.setItem(SALT_KEY, saltHex)
    }

    const salt = Hex.parse(saltHex)
    this._derivedKey = PBKDF2(password, salt, {
      keySize: KEY_SIZE,
      iterations: PBKDF2_ITERATIONS,
    }).toString()

    // Persist in sessionStorage so the key survives page reloads within
    // the same tab. Automatically cleared when the tab closes.
    sessionStorage.setItem(SESSION_KEY, this._derivedKey)
  }

  /** Wipe the in-memory key and its sessionStorage cache. Call on logout. */
  wipeKey(): void {
    this._derivedKey = null
    sessionStorage.removeItem(SESSION_KEY)
  }

  get isKeyInitialized(): boolean {
    return this._derivedKey !== null
  }

  public secureStorage = new SecureStorage(localStorage, {
    hash: (key: string): string => SHA256(key).toString(),

    encrypt: (data: string): string => {
      if (!this._derivedKey) {
        throw new Error('StorageService: key not initialized — call initializeKey() at login.')
      }
      return AES.encrypt(data, this._derivedKey).toString()
    },

    decrypt: (data: string): string => {
      if (!this._derivedKey) {
        throw new Error('StorageService: key not initialized — call initializeKey() at login.')
      }
      return AES.decrypt(data, this._derivedKey).toString(Utf8)
    },
  })
}

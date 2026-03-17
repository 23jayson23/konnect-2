import { Injectable } from '@angular/core'
import SecureStorage from 'secure-web-storage'
import { SHA256, AES, Utf8, PBKDF2, Hex } from 'crypto-es'

// SALT_KEY stores a random per-installation salt in plain localStorage (public by design —
// a salt is not a secret; it only ensures the derived key is unique per installation).
const SALT_KEY = '_ls_salt'
const PBKDF2_ITERATIONS = 310_000
const KEY_SIZE = 8 // 8 × 32-bit words = 256 bits

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private _derivedKey: string | null = null

  constructor() {
    // Wipe the in-memory key whenever the tab closes or the page is refreshed.
    // After a reload the user must log in again to reinitialize the key.
    window.addEventListener('beforeunload', () => this.wipeKey())
  }

  /**
   * Derive and cache the AES key from the user's plaintext password.
   * Must be called once immediately after a successful login, before any
   * setJsonValue/getJsonValue calls are made.
   *
   * The random salt is generated on first use and stored in plain localStorage
   * (salts are public by design). On subsequent logins the same salt is reused
   * so existing encrypted values remain readable.
   */
  initializeKey(password: string): void {
    let saltHex = localStorage.getItem(SALT_KEY)

    if (!saltHex) {
      // Generate a cryptographically random 128-bit salt and persist it.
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
  }

  /** Wipe the in-memory key. Call on logout and it is called automatically on tab close. */
  wipeKey(): void {
    this._derivedKey = null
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

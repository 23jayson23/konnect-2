import { DEFAULT_INTERRUPTSOURCES, Idle } from '@ng-idle/core'
import { Keepalive } from '@ng-idle/keepalive'
import { LocalService } from './local.service'
import { Injectable } from '@angular/core'
import { Router } from '@angular/router'
import { jwtAuthService } from './jwt'

@Injectable()
export class IdleTimeoutService {
  constructor(
    private idle: Idle,
    private keepalive: Keepalive,
    private localService: LocalService,
    private router: Router,
    private jwtAuthService: jwtAuthService,
  ) {}

  idleState = ''
  timedOut = false
  lastPing?: Date = null

  reset() {
    this.idle.watch()
    this.timedOut = false
  }

  setIdle(timer) {
    this.idle.setIdle(2)
    this.idle.setTimeout(parseInt(timer) * 60)
    console.log(`Idle time of ${this.idle.getTimeout()} seconds is set`)
    this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES)

    this.idle.onIdleStart.subscribe(() => {
      this.idleState = "You've gone idle!"
      console.log(this.idleState)
    })

    this.idle.onIdleEnd.subscribe(() => {
      this.idleState = 'No longer this idle.'
      console.log(this.idleState)
      this.reset()
    })

    this.idle.onTimeout.subscribe(() => {
      this.idleState = 'Timed out!'
      console.log(this.idleState)
      this.timedOut = true
      this.jwtAuthService.logout()
      this.localService.setJsonValue('sessionId', '')
      this.localService.setJsonValue('userInfo', '')
      this.router.navigate(['/auth/login'])
    })

    this.idle.onTimeoutWarning.subscribe(countdown => {
      this.idleState = 'You will time out in ' + countdown + ' seconds!'
    })

    this.keepalive.interval(15)
    this.keepalive.onPing.subscribe(() => (this.lastPing = new Date()))

    if (this.localService.getJsonValue('userInfo')) {
      this.idle.watch()
    } else {
      this.idle.stop()
    }
  }
}

import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'

@Component({
  standalone: false,
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss'],
})
export class RegistrationComponent implements OnInit {
  activeForm = 'customerProfile'
  step = 1
  constructor(private router: Router) {}

  ngOnInit(): void {}

  setTab(tab) {
    this.step = tab
    if (tab == 5) {
      this.router.navigate(['/settlement'])
    }
  }
}

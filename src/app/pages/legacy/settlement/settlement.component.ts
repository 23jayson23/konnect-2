import { Component, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'app-settlement',
  templateUrl: './settlement.component.html',
  styleUrls: ['./settlement.component.scss'],
})
export class SettlementComponent implements OnInit {
  constructor() {}
  exist: boolean = false
  ngOnInit(): void {}
}

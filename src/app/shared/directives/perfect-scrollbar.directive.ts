import { Directive, ElementRef, OnInit } from '@angular/core'

@Directive({
  standalone: false,
  selector: 'perfect-scrollbar',
})
export class PerfectScrollbarDirective implements OnInit {
  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    const host = this.el.nativeElement
    host.style.display = 'block'
    host.style.position = 'relative'
    host.style.width = '100%'
    host.style.overflowY = 'auto'
    host.style.overflowX = 'hidden'
    host.style.setProperty('-webkit-overflow-scrolling', 'touch')
  }
}

import { Component, Input, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'app-players-pdf',
  templateUrl: './players.component.html',
  styleUrls: ['./players.component.scss'],
})
export class PlayersPDFComponent implements OnInit {
  @Input('pdf_title') pdf_title: any = ''
  @Input('pdf_data') pdf_data: any[]
  @Input('pdf_fields') pdf_fields: any[]
  @Input('version_number') version_number: any = ''
  @Input('doc_gen') doc_gen: any = ''
  @Input('period') period: any = ''
  @Input('ImageTitle') ImageTitle: any = ''
  @Input('imageURL') imageURL: any = ''
  @Input('imageBack') imageBack: any = ''

  constructor() {}

  ngOnInit(): void {}
}

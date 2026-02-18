import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { default as TippingData } from './tipping.json'
import { PaginatedResponse, User } from './type'
import { ModalService } from 'src/app/services/modal.service'
import { AddNewComponent } from './modal/add-new/add-new.component'
import { EditComponent } from './modal/edit/edit.component'

@Component({
  selector: 'app-tipping',
  templateUrl: './tipping.component.html',
  styleUrls: ['./tipping.component.scss'],
})
export class TippingComponent implements OnInit {
  roleFilter: string = ''
  filterBy: any[] = []
  pageIndex: number = 1
  pageSize: number = 10
  pageTotal: number = 0
  filteredEmployeeList!: Array<User>
  listOfEmployee = [
    {
      title: 'First Name',
      sortOrder: null,
      dataIndex: 'firstName',
      width: '120px',
      sortFn: (a: User, b: User) => a.firstName.localeCompare(b.firstName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Last Name',
      sortOrder: null,
      dataIndex: 'lastName',
      width: '120px',
      sortFn: (a: User, b: User) => a.lastName.localeCompare(b.lastName),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Mobile Number',
      sortOrder: null,
      dataIndex: 'mobileNumber',
      width: '120px',
      sortFn: (a: User, b: User) => a.mobileNumber.localeCompare(b.mobileNumber),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Date of Birth',
      sortOrder: null,
      dataIndex: 'firstName',
      width: '120px',
      sortFn: (a: User, b: User) => a.dateOfBirth.localeCompare(b.dateOfBirth),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'ID No',
      sortOrder: null,
      dataIndex: 'ID',
      width: '120px',
      sortFn: (a: User, b: User) => a.ID.localeCompare(b.ID),
      sortDirections: ['ascend', 'descend', null],
    },
    {
      title: 'Status',
      sortOrder: null,
      dataIndex: 'status',
      width: '120px',
      sortFn: (a: User, b: User) => a.status.localeCompare(b.status),
      sortDirections: ['ascend', 'descend', null],
    },
  ]

  constructor(private router: Router, private modalService: ModalService) {}

  ngOnInit(): void {
    this.loadTippingData()
  }

  //just Mock Up Data
  loadTippingData() {
    this.filteredEmployeeList = TippingData.data
  }

  showAddNew() {
    this.modalService.openComponentModal(AddNewComponent, {})
  }
  handleEditInformation(data: User) {
    this.modalService.openComponentModal(EditComponent, { data })
  }
}

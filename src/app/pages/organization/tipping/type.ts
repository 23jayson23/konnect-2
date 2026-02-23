export type Status = 'Active' | 'Pending' | 'Disabled'

export interface User {
  firstName: string
  lastName: string
  mobileNumber: string
  dateOfBirth: string // ISO format: YYYY-MM-DD
  ID: string
  status: Status | string
}

export interface PaginatedResponse<T> {
  page: number
  pageSize: number
  total: number
  data: T[]
}

export type Action = 'ADD' | 'EDIT' | 'DELETE'

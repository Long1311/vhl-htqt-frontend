export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface ErrorResponse {
  status: number
  message: string
  timestamp: string
}

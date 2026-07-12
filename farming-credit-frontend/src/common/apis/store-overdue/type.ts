export interface OverdueOrder {
  id: number
  orderNo: string
  farmerName: string
  farmerPhone: string
  totalAmount: number
  debtAmount: number
  dueDate: string
  overdueDays: number
  lastRemindTime?: string
}

export interface OverdueListRequest {
  currentPage: number
  size: number
  farmerName?: string
  minDays?: number
  maxDays?: number
}

export type OverdueListResponse = ApiResponseData<{
  list: OverdueOrder[]
  total: number
}>

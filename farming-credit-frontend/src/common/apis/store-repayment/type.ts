export interface RepaymentRecord {
  id: number
  repaymentNo: string
  orderNo: string
  farmerName: string
  repaymentDate: string
  repaymentAmount: number
  repaymentType: string
  operatorName: string
  remark?: string
}

export interface RepaymentListRequest {
  currentPage: number
  size: number
  farmerName?: string
  startDate?: string
  endDate?: string
}

export type RepaymentListResponse = ApiResponseData<{
  list: RepaymentRecord[]
  total: number
}>

export interface CreateRepaymentRequest {
  orderId: number
  repaymentDate: string
  repaymentAmount: number
  repaymentType: string
  remark?: string
}

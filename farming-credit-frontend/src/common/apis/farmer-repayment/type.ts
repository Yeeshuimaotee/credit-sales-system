export interface FarmerRepaymentRecord {
  id: number
  repaymentNo: string
  orderNo: string
  repaymentDate: string
  repaymentAmount: number
  repaymentType: string
  remark?: string
}

export interface FarmerRepaymentListRequest {
  currentPage: number
  size: number
  startDate?: string
  endDate?: string
}

export type FarmerRepaymentListResponse = ApiResponseData<{
  list: FarmerRepaymentRecord[]
  total: number
}>

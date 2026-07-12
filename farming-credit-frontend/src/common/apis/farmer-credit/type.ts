export interface FarmerCreditRecord {
  id: number
  evaluationDate: string
  score: number
  level: string
  repaymentRate: number
  avgOverdueDays: number
  totalOverdueCount: number
  remark?: string
}

export interface FarmerCreditListRequest {
  currentPage: number
  size: number
}

export type FarmerCreditListResponse = ApiResponseData<{
  list: FarmerCreditRecord[]
  total: number
}>

export interface CreditEvalRecord {
  id: number
  farmerId: number
  farmerName: string
  evaluationDate: string
  score: number
  level: string
  repaymentRate: number
  avgOverdueDays: number
  totalOverdueCount: number
}

export interface CreditEvalListRequest {
  current: number
  size: number
  farmerName?: string
  level?: string
}

export type CreditEvalListResponse = ApiResponseData<{
  records: CreditEvalRecord[]
  total: number
  current: number
  size: number
}>

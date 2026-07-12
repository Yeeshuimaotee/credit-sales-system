/** 信用评估类型 */
export interface CreditEvaluation {
  id?: number
  farmerId: number
  storeId?: number
  evaluationDate: string
  evaluationType: string
  score?: number
  level?: string
  repaymentRate?: number
  avgOverdueDays?: number
  totalOverdueCount?: number
  totalOrderCount?: number
  totalTransactionAmount?: number
  annualCreditAmount?: number
  creditFrequency?: number
  activeMonthRatio?: number
  seasonalRiskScore?: number
  recommendedCreditLimit?: number
  riskFactors?: string
  improvementSuggestions?: string
  evaluatorId?: number
  evaluatorName?: string
  createTime?: string
}

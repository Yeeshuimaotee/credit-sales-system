/** 还款记录类型 */
export interface Repayment {
  id?: number
  repaymentNo?: string
  orderId: number
  farmerId: number
  storeId: number
  repaymentDate: string
  repaymentAmount: number
  repaymentType: string
  beforeDebt?: number
  afterDebt?: number
  isOverdue?: number
  overdueDays?: number
  overdueFee?: number
  remark?: string
  attachmentIds?: string[]
  operatorId?: number
  operatorName?: string
  createTime?: string
}

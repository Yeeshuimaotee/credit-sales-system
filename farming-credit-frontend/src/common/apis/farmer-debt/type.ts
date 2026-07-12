/** 农户欠款 DTO */
export interface FarmerDebtDTO {
  farmerId: number
  farmerName: string
  phone: string
  totalDebt: number
  overdueDebt: number
  normalDebt: number
  totalOrderCount: number
  unpaidOrderCount: number
  overdueOrderCount: number
  creditScore: number
  creditLevel: string
  upcomingRepayments: DebtItem[]
  debtTrend: DebtTrend[]
}

/** 欠款明细项 */
export interface DebtItem {
  orderId: number
  orderNo: string
  orderDate: string
  totalAmount: number
  paidAmount: number
  debtAmount: number
  dueDate: string
  overdueDays: number
  orderStatus: string
}

/** 欠款趋势项 */
export interface DebtTrend {
  month: string
  debtAmount: number
}

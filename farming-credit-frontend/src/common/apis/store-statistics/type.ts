export interface StatisticsData {
  salesTrend: Array<{ date: string, amount: number }>
  topProducts: Array<{ productName: string, sales: number }>
  customerRank: Array<{ farmerName: string, totalAmount: number }>
  repaymentRate: number
  overdueRate: number
}

export interface StatisticsRequest {
  startDate: string
  endDate: string
  type?: "day" | "month" | "year"
}

export type StatisticsResponse = ApiResponseData<StatisticsData>

// 管理员仪表板
export interface AdminDashboardStats {
  totalUsers: number
  totalOrders: number
  overdueOrders: number
  todaySales: string
  recentLogs: Array<{
    time: string
    user: string
    action: string
    ip: string
  }>
}
export type AdminDashboardResponse = ApiResponseData<AdminDashboardStats>

// 农户仪表板
export interface FarmerDashboardStats {
  totalDebt: number
  creditLevel: string
  overdueCount: number
  recentOrders: Array<{
    orderNo: string
    orderDate: string
    totalAmount: number
    dueDate: string
    status: string
  }>
}
export type FarmerDashboardResponse = ApiResponseData<FarmerDashboardStats>

// 店主仪表板
export interface StoreOwnerDashboardStats {
  todaySales: number
  monthSales: number
  customerCount: number
  overdueAmount: number
  recentOrders: Array<{
    orderNo: string
    farmerName: string
    totalAmount: number
    dueDate: string
    status: string
  }>
}
export type StoreOwnerDashboardResponse = ApiResponseData<StoreOwnerDashboardStats>

// 店铺统计看板数据
export interface DashboardStatisticsDTO {
  todaySales: number
  monthSales: number
  customerCount: number
  overdueAmount: number
  recentOrders: Array<{
    orderNo: string
    farmerName: string
    totalAmount: number
    dueDate: string
    status: string
  }>
}

// 商品排行
export interface ProductRanking {
  productId: number
  productName: string
  salesAmount: number
  salesCount: number
}

// 客户欠款排行
export interface CustomerDebtRanking {
  farmerId: number
  farmerName: string
  debtAmount: number
  overdueDays: number
}

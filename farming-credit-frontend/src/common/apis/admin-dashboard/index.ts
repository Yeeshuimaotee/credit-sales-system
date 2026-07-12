import { request } from '@/http/axios'

export interface AdminDashboardResponse {
  totalUsers: number
  activeUsers: number
  totalOrders: number
  pendingOrders: number
  overdueOrders: number
  totalSales: number
  todaySales: number
}

/** 获取管理员仪表盘数据 */
export function getAdminDashboardApi() {
  return request<AdminDashboardResponse>({
    url: '/dashboard/admin',
    method: 'get'
  })
}

/** 获取系统日志列表 */
export function getSystemLogsApi(page: number, size: number) {
  return request({
    url: '/dashboard/logs',
    method: 'get',
    params: { page, size }
  })
}

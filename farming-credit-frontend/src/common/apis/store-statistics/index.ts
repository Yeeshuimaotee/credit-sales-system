import { request } from '@/http/axios'

export interface StoreOwnerStatisticsResponse {
  totalSales: number
  totalOrders: number
  totalCustomers: number
}

/** 获取店主统计报表数据 */
export function getStoreOwnerStatisticsApi(
  storeId: number,
  startDate?: string,
  endDate?: string
) {
  return request<StoreOwnerStatisticsResponse>({
    url: '/dashboard/store_owner/statistics',
    method: 'get',
    params: { storeId, startDate, endDate }
  })
}

/** 获取销售趋势数据 */
export function getSalesTrendApi(
  storeId: number,
  startDate: string,
  endDate: string,
  type: string = 'day'
) {
  return request({
    url: '/dashboard/sales-trend',
    method: 'get',
    params: { storeId, startDate, endDate, type }
  })
}

/** 获取热销商品排行 */
export function getHotProductsApi(storeId: number, limit: number = 10) {
  return request({
    url: '/dashboard/hot-products',
    method: 'get',
    params: { storeId, limit }
  })
}

/** 获取客户欠款排行 */
export function getDebtRankingApi(storeId: number, limit: number = 10) {
  return request({
    url: '/dashboard/debt-ranking',
    method: 'get',
    params: { storeId, limit }
  })
}

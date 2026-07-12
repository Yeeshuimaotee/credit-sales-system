import type * as Dashboard from "./type"
import { request } from "@/http/axios"

/** 获取店铺统计看板数据 */
export function getStoreDashboardApi(storeId: number) {
  return request<Dashboard.DashboardStatisticsDTO>({
    url: `/store_owner/dashboard`,
    method: "GET"
  })
}

/** 获取销售趋势数据 */
export function getSalesTrendApi(storeId: number, startDate: string, endDate: string, type: string = "day") {
  return request({
    url: "/store_owner/dashboard/sales-trend",
    method: "GET",
    params: { storeId, startDate, endDate, type }
  })
}

/** 获取热销商品排行 */
export function getHotProductsApi(storeId: number, limit: number = 10) {
  return request<Dashboard.ProductRanking[]>({
    url: "/store_owner/dashboard/hot-products",
    method: "GET",
    params: { storeId, limit }
  })
}

/** 获取客户欠款排行 */
export function getDebtRankingApi(storeId: number, limit: number = 10) {
  return request<Dashboard.CustomerDebtRanking[]>({
    url: "/store_owner/dashboard/debt-ranking",
    method: "GET",
    params: { storeId, limit }
  })
}

/** 获取回款趋势数据 */
export function getRepaymentTrendApi(storeId: number, startDate: string, endDate: string, type: string = "day") {
  return request({
    url: "/store_owner/dashboard/repayment-trend",
    method: "GET",
    params: { storeId, startDate, endDate, type }
  })
}

import type * as FarmerDebt from "./type"
import { request } from "@/http/axios"

/** 获取农户欠款总览 */
export function getDebtOverviewApi(farmerId: number) {
  return request<FarmerDebt.FarmerDebtDTO>({
    url: "/farmer/debt/overview",
    method: "GET",
    params: { farmerId }
  })
}

/** 获取农户欠款趋势 */
export function getDebtTrendApi(farmerId: number, months: number = 6) {
  return request({
    url: "/farmer/debt/trend",
    method: "GET",
    params: { farmerId, months }
  })
}

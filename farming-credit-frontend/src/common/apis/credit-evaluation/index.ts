import type * as CreditEvaluation from "./type"
import { request } from "@/http/axios"

/** 获取农户信用评估历史 */
export function getEvaluationHistoryApi(farmerId: number) {
  return request<CreditEvaluation.CreditEvaluation[]>({
    url: `/credit-evaluation/farmer/${farmerId}`,
    method: "GET"
  })
}

/** 获取农户最新评估结果 */
export function getLatestEvaluationApi(farmerId: number) {
  return request<CreditEvaluation.CreditEvaluation>({
    url: `/credit-evaluation/farmer/${farmerId}/latest`,
    method: "GET"
  })
}

/** 手动触发信用评估 */
export function manualEvaluateApi(farmerId: number, storeId: number, operatorId?: number, operatorName?: string) {
  return request<CreditEvaluation.CreditEvaluation>({
    url: "/credit-evaluation/evaluate",
    method: "POST",
    params: { farmerId, storeId, operatorId, operatorName }
  })
}

/** 分页查询店铺评估记录 */
export function getStoreEvaluationsApi(storeId: number, current: number = 1, size: number = 10) {
  return request<CreditEvaluation.CreditEvaluation[]>({
    url: `/credit-evaluation/store/${storeId}`,
    method: "GET",
    params: { current, size }
  })
}

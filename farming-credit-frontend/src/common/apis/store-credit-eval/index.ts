import type * as StoreCreditEval from "./type"
import { request } from "@/http/axios"

/** 获取农户信用评估列表 */
export function getCreditEvalListApi(params: StoreCreditEval.CreditEvalListRequest) {
  return request<StoreCreditEval.CreditEvalListResponse>({
    url: "/store_owner/evaluations",
    method: "GET",
    params
  })
}

/** 手动触发信用评估 */
export function triggerCreditEvalApi(farmerId: number) {
  return request({
    url: `/store_owner/farmers/${farmerId}/evaluate`,
    method: "POST"
  })
}

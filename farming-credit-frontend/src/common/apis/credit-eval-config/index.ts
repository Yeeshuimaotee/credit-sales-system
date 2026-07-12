import { request } from "@/http/axios"

/**
 * 信用评估权重配置 API
 */

export interface CreditEvaluationWeight {
  id?: number
  storeId: number
  repaymentRateWeight: number
  overdueDaysWeight: number
  overdueCountWeight: number
  orderCountWeight: number
  creditAmountWeight: number
  baseScore: number
  createdBy?: number
  updatedBy?: number
  createTime?: string
  updateTime?: string
}

/** 获取信用评估权重配置 */
export function getCreditEvalConfigApi() {
  return request<CreditEvaluationWeight>({
    url: "/store_owner/credit-eval-config",
    method: "GET"
  })
}

/** 保存信用评估权重配置 */
export function saveCreditEvalConfigApi(data: CreditEvaluationWeight) {
  return request<CreditEvaluationWeight>({
    url: "/store_owner/credit-eval-config",
    method: "POST",
    data
  })
}

/** 获取默认信用评估权重配置 */
export function getDefaultCreditEvalConfigApi() {
  return request<CreditEvaluationWeight>({
    url: "/store_owner/credit-eval-config/default",
    method: "GET"
  })
}

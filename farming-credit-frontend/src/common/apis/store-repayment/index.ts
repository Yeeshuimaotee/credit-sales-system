import type * as StoreRepayment from "./type"
import { request } from "@/http/axios"

/** 获取还款记录列表 */
export function getRepaymentListApi(params: StoreRepayment.RepaymentListRequest) {
  return request<StoreRepayment.RepaymentListResponse>({
    url: "/store_owner/repayments",
    method: "GET",
    params
  })
}

/** 登记还款 */
export function createRepaymentApi(data: StoreRepayment.CreateRepaymentRequest) {
  return request({
    url: "/store_owner/repayments",
    method: "POST",
    data
  })
}

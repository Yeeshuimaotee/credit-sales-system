import type * as FarmerRepayment from "./type"
import { request } from "@/http/axios"

/** 获取农户还款记录列表 */
export function getFarmerRepaymentListApi(params: FarmerRepayment.FarmerRepaymentListRequest) {
  return request<FarmerRepayment.FarmerRepaymentListResponse>({
    url: "/farmer/repayments",
    method: "GET",
    params
  })
}

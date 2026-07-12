import type * as FarmerCredit from "./type"
import { request } from "@/http/axios"

/** 获取农户信用记录列表 */
export function getFarmerCreditListApi(params: FarmerCredit.FarmerCreditListRequest) {
  return request<FarmerCredit.FarmerCreditListResponse>({
    url: "/farmer/credit-history",
    method: "GET",
    params
  })
}

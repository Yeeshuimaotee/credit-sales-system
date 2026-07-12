import type * as StoreFarmer from "./type"
import { request } from "@/http/axios"

/** 获取关联农户列表 */
export function getStoreFarmerListApi(params: StoreFarmer.StoreFarmerListRequest) {
  return request<StoreFarmer.StoreFarmerListResponse>({
    url: "/store_owner/farmers",
    method: "GET",
    params
  })
}

/** 获取农户下拉选项（用于新增订单） */
export function getFarmerSelectApi() {
  return request<{ id: number, farmerName: string }[]>({
    url: "/store_owner/farmers/select",
    method: "GET"
  })
}

/** 设置农户信用额度 */
export function setFarmerCreditApi(farmerId: number, data: StoreFarmer.SetCreditRequest) {
  return request({
    url: `/store_owner/farmers/${farmerId}/credit`,
    method: "PUT",
    data
  })
}

// 获取农户信用额度
export function getFarmerCreditInfoApi(farmerId: number) {
  return request<StoreFarmer.FarmerCreditInfoResponse>({
    url: `/store_owner/farmers/${farmerId}/credit-info`,
    method: "GET"
  })
}

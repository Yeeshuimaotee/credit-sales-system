import type * as FarmerOrder from "./type"
import { request } from "@/http/axios"

/** 获取农户订单列表 */
export function getFarmerOrderListApi(params: FarmerOrder.FarmerOrderListRequest) {
  return request<FarmerOrder.FarmerOrderListResponse>({
    url: "/farmer/orders",
    method: "GET",
    params
  })
}

/** 获取订单详情 */
export function getFarmerOrderDetailApi(id: number) {
  return request<FarmerOrder.FarmerOrderDetailResponse>({
    url: `/farmer/orders/${id}`,
    method: "GET"
  })
}

/** 获取订单的还款记录 */
export function getOrderRepaymentsApi(orderId: number) {
  return request<FarmerOrder.OrderRepaymentListResponse>({
    url: `/farmer/orders/${orderId}/repayments`,
    method: "GET"
  })
}

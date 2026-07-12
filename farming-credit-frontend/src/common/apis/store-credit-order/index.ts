import type * as StoreCreditOrder from "./type"
import { request } from "@/http/axios"

/** 获取赊销订单列表 */
export function getCreditOrderListApi(params: StoreCreditOrder.CreditOrderListRequest) {
  return request<StoreCreditOrder.CreditOrderListResponse>({
    url: "/store_owner/credit-orders",
    method: "GET",
    params
  })
}

/** 创建赊销订单 */
export function createCreditOrderApi(data: StoreCreditOrder.CreateCreditOrderRequest) {
  return request({
    url: "/store_owner/credit-orders",
    method: "POST",
    data
  })
}

/** 审核订单 */
export function approveCreditOrderApi(id: number, _data?: StoreCreditOrder.ApproveRequest) {
  return request({
    url: `/store_owner/credit-orders/${id}/approve`,
    method: "POST"
  })
}

/** 拒绝订单 */
export function rejectCreditOrderApi(id: number, data: StoreCreditOrder.RejectRequest) {
  return request({
    url: `/store_owner/credit-orders/${id}/reject`,
    method: "POST",
    params: { reason: data.reason }
  })
}

/** 取消订单 */
export function cancelCreditOrderApi(id: number, data: StoreCreditOrder.CancelRequest) {
  return request({
    url: `/store_owner/credit-orders/${id}/cancel`,
    method: "POST",
    params: { reason: data.reason }
  })
}

/** 获取订单详情 */
export function getOrderDetailApi(id: number) {
  return request<StoreCreditOrder.OrderDetailResponse>({
    url: `/store_owner/credit-orders/${id}`,
    method: "GET"
  })
}

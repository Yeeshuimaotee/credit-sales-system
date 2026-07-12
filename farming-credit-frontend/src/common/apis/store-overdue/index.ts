import type * as StoreOverdue from "./type"
import { request } from "@/http/axios"

/** 获取逾期预警列表 */
export function getOverdueListApi(params: StoreOverdue.OverdueListRequest) {
  return request<StoreOverdue.OverdueListResponse>({
    url: "/store_owner/overdue-alerts",
    method: "GET",
    params
  })
}

/** 发送提醒 */
export function sendOverdueReminderApi(orderId: number) {
  return request({
    url: `/store_owner/overdue-alerts/send/${orderId}`,
    method: "POST"
  })
}

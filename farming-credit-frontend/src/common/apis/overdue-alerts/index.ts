import { request } from "@/http/axios"

/**
 * 获取逾期订单列表
 */
export function getOverdueOrdersApi(params?: { minOverdueDays?: number }) {
  return request({
    url: "/store_owner/repayments/overdue-orders",
    method: "GET",
    params
  })
}

/**
 * 发送逾期提醒
 */
export function sendOverdueReminderApi(data: {
  orderId: number
  farmerId: number
  storeId: number
}) {
  return request({
    url: "/reminders/overdue",
    method: "POST",
    params: data
  })
}

/**
 * 获取提醒记录列表
 */
export function getReminderLogsApi(params: {
  farmerId?: number
  current: number
  size: number
}) {
  return request({
    url: "/store_owner/reminders/logs",
    method: "GET",
    params
  })
}

import { request } from "@/http/axios"

/**
 * 检查提醒是否已被农户读取
 */
export function checkReminderReadApi(orderId: number, farmerId: number) {
  return request({
    url: "/reminders/check-read",
    method: "GET",
    params: { orderId, farmerId }
  })
}

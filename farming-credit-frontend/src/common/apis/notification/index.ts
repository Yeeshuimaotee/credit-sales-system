import type * as Notification from "./type"
import { request } from "@/http/axios"

/** 获取农户消息列表 */
export function getFarmerNotificationsApi(farmerId: number, limit: number = 20) {
  return request<Notification.Notification[]>({
    url: `/notifications/farmer/${farmerId}`,
    method: "GET",
    params: { limit }
  })
}

/** 获取农户未读消息 */
export function getUnreadNotificationsApi(farmerId: number, limit: number = 10) {
  return request<Notification.Notification[]>({
    url: `/notifications/farmer/${farmerId}/unread`,
    method: "GET",
    params: { limit }
  })
}

/** 获取农户未读消息数 */
export function getUnreadCountApi(farmerId: number) {
  return request<{ count: number }>({
    url: `/notifications/farmer/${farmerId}/unread-count`,
    method: "GET"
  })
}

/** 标记消息为已读 */
export function markAsReadApi(notificationId: number) {
  return request({
    url: `/notifications/${notificationId}/read`,
    method: "PUT"
  })
}

/** 批量标记为已读 */
export function markBatchAsReadApi(notificationIds: number[]) {
  return request({
    url: "/notifications/batch-read",
    method: "PUT",
    data: notificationIds
  })
}

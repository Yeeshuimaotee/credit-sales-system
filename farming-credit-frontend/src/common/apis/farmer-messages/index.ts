import { request } from "@/http/axios"

/**
 * 获取农户消息列表
 */
export function getFarmerMessagesApi(params?: {
  current?: number
  size?: number
  isRead?: number // 0-未读，1-已读
}) {
  return request({
    url: "/farmer/messages",
    method: "GET",
    params
  })
}

/**
 * 标记消息为已读
 */
export function markMessageAsReadApi(messageId: number) {
  return request({
    url: `/farmer/messages/${messageId}/read`,
    method: "PUT"
  })
}

/**
 * 批量标记消息为已读
 */
export function batchMarkMessagesAsReadApi(messageIds: number[]) {
  return request({
    url: "/farmer/messages/batch-read",
    method: "PUT",
    data: { messageIds }
  })
}

/**
 * 获取未读消息数量
 */
export function getUnreadMessageCountApi() {
  return request({
    url: "/farmer/messages/unread-count",
    method: "GET"
  })
}

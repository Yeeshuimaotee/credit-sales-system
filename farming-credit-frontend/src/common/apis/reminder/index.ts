import type * as Reminder from "./type"
import { request } from "@/http/axios"

/** 获取店铺活跃提醒规则 */
export function getActiveRulesApi(storeId: number) {
  return request<Reminder.ReminderRule[]>({
    url: `/reminders/rules/store/${storeId}`,
    method: "GET"
  })
}

/** 创建提醒规则 */
export function createRuleApi(data: Reminder.ReminderRule) {
  return request<Reminder.ReminderRule>({
    url: "/reminders/rules",
    method: "POST",
    data
  })
}

/** 更新提醒规则 */
export function updateRuleApi(data: Reminder.ReminderRule) {
  return request({
    url: "/reminders/rules",
    method: "PUT",
    data
  })
}

/** 删除提醒规则 */
export function deleteRuleApi(ruleId: number) {
  return request({
    url: `/reminders/rules/${ruleId}`,
    method: "DELETE"
  })
}

/** 获取农户提醒记录 */
export function getFarmerRemindersApi(farmerId: number, limit: number = 20) {
  return request<Reminder.ReminderLog[]>({
    url: `/reminders/farmer/${farmerId}`,
    method: "GET",
    params: { limit }
  })
}

/** 标记提醒为已读 */
export function markAsReadApi(reminderId: number) {
  return request({
    url: `/reminders/${reminderId}/read`,
    method: "PUT"
  })
}

/** 发送逾期提醒 */
export function sendOverdueReminderApi(orderId: number, farmerId: number, storeId: number) {
  return request({
    url: "/reminders/overdue",
    method: "POST",
    params: { orderId, farmerId, storeId }
  })
}

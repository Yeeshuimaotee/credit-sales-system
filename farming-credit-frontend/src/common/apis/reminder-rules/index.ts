import { request } from '@/http/axios'
import type { ReminderRule } from './type'

export interface ReminderRuleListResponse {
  records: ReminderRule[]
  total: number
  size: number
  current: number
}

/** 获取提醒规则列表 */
export function getReminderRuleListApi(
  storeId: number,
  page: number = 1,
  size: number = 10
) {
  return request<ReminderRuleListResponse>({
    url: '/reminders/rules',
    method: 'get',
    params: { storeId, page, size }
  })
}

/** 获取活跃提醒规则 */
export function getActiveRulesApi(storeId: number) {
  return request<ReminderRule[]>({
    url: `/reminders/rules/store/${storeId}`,
    method: 'get'
  })
}

/** 创建提醒规则 */
export function createReminderRuleApi(rule: Partial<ReminderRule>) {
  return request<ReminderRule>({
    url: '/reminders/rules',
    method: 'post',
    data: rule
  })
}

/** 更新提醒规则 */
export function updateReminderRuleApi(rule: ReminderRule) {
  return request({
    url: '/reminders/rules',
    method: 'put',
    data: rule
  })
}

/** 删除提醒规则 */
export function deleteReminderRuleApi(ruleId: number) {
  return request({
    url: `/reminders/rules/${ruleId}`,
    method: 'delete'
  })
}

/** 提醒规则类型 */
export interface ReminderRule {
  id?: number
  ruleName: string
  storeId?: number
  ruleType: string
  triggerType: string
  triggerDays?: number
  seasonalMonths?: number[]
  messageTemplate: string
  notificationChannels?: string[]
  isActive?: number
  creatorId?: number
  creatorName?: string
  createTime?: string
}

/** 提醒记录类型 */
export interface ReminderLog {
  id?: number
  ruleId?: number
  farmerId: number
  storeId: number
  reminderType: string
  reminderDate: string
  messageContent: string
  notificationChannels?: string[]
  sendStatus: string
  readTime?: string
  remark?: string
  createTime?: string
}

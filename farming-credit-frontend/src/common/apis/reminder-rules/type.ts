export interface ReminderRule {
  id?: number
  storeId: number
  ruleName: string
  ruleType: string // OVERDUE, UPCOMING, SEASONAL
  triggerType: string // DAYS_BEFORE, DAYS_AFTER, SPECIFIC_MONTH
  triggerValue?: number
  triggerMonths?: string // JSON array string, e.g., "[1,2,3]"
  messageTemplate: string
  notificationChannels: string // JSON array string, e.g., "[\"APP\",\"SMS\"]"
  isActive: number // 0 or 1
  createTime?: string
  updateTime?: string
}

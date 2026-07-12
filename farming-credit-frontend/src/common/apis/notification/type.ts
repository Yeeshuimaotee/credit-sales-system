/** 消息通知类型 */
export interface Notification {
  id?: number
  farmerId: number
  storeId: number
  title: string
  content: string
  type: string
  priority: string
  isRead: number
  readTime?: string
  relatedType?: string
  relatedId?: number
  createTime?: string
}

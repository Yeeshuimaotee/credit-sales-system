import { request } from "@/http/axios"

/**
 * 操作日志API
 */
export namespace AdminLogs {
  /**
   * 操作日志列表响应
   */
  export interface OperationLogListResponse {
    records: {
      time: string
      username: string
      logType: string
      operation: string
      ip: string
      duration: number
    }[]
    total: number
    current: number
    size: number
  }
}

/**
 * 获取操作日志列表
 */
export function getOperationLogListApi(page: number, size: number, username?: string, logType?: string) {
  return request<AdminLogs.OperationLogListResponse>({
    url: "/operation-log/list",
    method: "get",
    params: { page, size, username, logType }
  })
}

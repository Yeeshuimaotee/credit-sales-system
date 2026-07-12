export interface LogInfo {
  id: number
  logType: "OPERATION" | "LOGIN" | "ERROR" | "SYSTEM"
  username: string
  operation: string
  requestUrl?: string
  method?: string
  ipAddress: string
  duration?: number
  createTime: string
}

export interface LogListRequest {
  currentPage: number
  size: number
  username?: string
  logType?: string
  startTime?: string
  endTime?: string
}

export type LogListResponse = ApiResponseData<{
  list: LogInfo[]
  total: number
}>

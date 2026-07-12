import type * as Log from "./type"
import { request } from "@/http/axios"

/** 获取日志列表 */
export function getLogListApi(params: Log.LogListRequest) {
  return request<Log.LogListResponse>({
    url: "/admin/logs",
    method: "GET",
    params
  })
}

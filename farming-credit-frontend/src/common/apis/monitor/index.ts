import type * as Monitor from "./type"
import { request } from "@/http/axios"

/** 获取服务器信息 */
export function getServerInfoApi() {
  return request<Monitor.ServerInfoResponse>({
    url: "/admin/monitor/server",
    method: "GET"
  })
}

/** 获取实时监控数据（如CPU、内存趋势） */
export function getMonitorTrendApi() {
  return request<Monitor.MonitorTrendResponse>({
    url: "/admin/monitor/trend",
    method: "GET"
  })
}

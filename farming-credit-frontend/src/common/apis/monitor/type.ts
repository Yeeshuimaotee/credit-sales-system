export interface ServerInfo {
  osName: string
  osVersion: string
  osArch: string
  cpuCores: number
  cpuUsage: number
  memoryTotal: string
  memoryUsed: string
  memoryUsage: number
  diskTotal: string
  diskUsed: string
  diskUsage: number
  jvmVersion: string
  jvmVendor: string
  startTime: string
  runTime: string
}

export type ServerInfoResponse = ApiResponseData<ServerInfo>

export interface MonitorTrend {
  timestamps: string[]
  cpuData: number[]
  memoryData: number[]
}

export type MonitorTrendResponse = ApiResponseData<MonitorTrend>

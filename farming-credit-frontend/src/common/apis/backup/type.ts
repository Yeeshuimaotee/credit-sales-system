export interface BackupFile {
  fileName: string
  fileSize: string // 格式如 "2.3 MB"
  createTime: string
}

export interface CreateBackupResponse {
  fileName: string
  fileSize: string
}

export interface AutoBackupConfig {
  enabled: boolean
  cycle: "daily" | "weekly" | "monthly"
  keepCount: number
  time?: string // 备份时间，如 "03:00"
}

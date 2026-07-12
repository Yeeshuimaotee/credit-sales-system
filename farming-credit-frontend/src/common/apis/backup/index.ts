import type * as Backup from "./type"
import { request } from "@/http/axios"

/** 获取备份文件列表 */
export function getBackupListApi() {
  return request<Backup.BackupFile[]>({
    url: "/admin/backup/list",
    method: "GET"
  })
}

/** 创建备份 */
export function createBackupApi() {
  return request<Backup.CreateBackupResponse>({
    url: "/admin/backup",
    method: "POST"
  })
}

/** 下载备份文件 */
export function downloadBackupApi(fileName: string) {
  // 注意：文件下载可能需要特殊处理，返回blob
  return request<Blob>({
    url: "/admin/backup/download",
    method: "GET",
    params: { fileName },
    responseType: "blob"
  })
}

/** 恢复备份 */
export function restoreBackupApi(fileName: string) {
  return request({
    url: "/admin/backup/restore",
    method: "POST",
    data: { fileName }
  })
}

/** 删除备份文件 */
export function deleteBackupApi(fileName: string) {
  return request({
    url: "/admin/backup",
    method: "DELETE",
    params: { fileName }
  })
}

/** 获取自动备份配置 */
export function getAutoBackupConfigApi() {
  return request<Backup.AutoBackupConfig>({
    url: "/admin/backup/config",
    method: "GET"
  })
}

/** 保存自动备份配置 */
export function saveAutoBackupConfigApi(data: Backup.AutoBackupConfig) {
  return request({
    url: "/admin/backup/config",
    method: "PUT",
    data
  })
}

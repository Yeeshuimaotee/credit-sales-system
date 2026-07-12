import type * as Permission from "./type"
import { request } from "@/http/axios"

/** 获取权限树（用于配置角色权限） */
export function getPermissionTreeApi() {
  return request<Permission.PermissionTreeResponse>({
    url: "/admin/permissions/tree",
    method: "GET"
  })
}

/** 获取指定角色已分配的权限ID列表 */
export function getRolePermissionIdsApi(roleId: number) {
  return request<number[]>({
    url: `/admin/roles/${roleId}/permissions`,
    method: "GET"
  })
}

/** 保存角色权限 */
export function assignPermissionsToRoleApi(roleId: number, permissionIds: number[]) {
  return request({
    url: `/admin/roles/${roleId}/permissions`,
    method: "POST",
    data: { permissionIds }
  })
}

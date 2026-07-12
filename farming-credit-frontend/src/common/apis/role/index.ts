import type * as Role from "./type"
import { request } from "@/http/axios"

/** 获取角色列表 */
export function getRoleListApi(params: Role.RoleListRequest) {
  return request<Role.RoleListResponse>({
    url: "/admin/roles",
    method: "GET",
    params
  })
}

/** 创建角色 */
export function createRoleApi(data: Role.CreateRoleRequest) {
  return request({
    url: "/admin/roles",
    method: "POST",
    data
  })
}

/** 更新角色 */
export function updateRoleApi(id: number, data: Role.UpdateRoleRequest) {
  return request({
    url: `/admin/roles/${id}`,
    method: "PUT",
    data
  })
}

/** 删除角色 */
export function deleteRoleApi(id: number) {
  return request({
    url: `/admin/roles/${id}`,
    method: "DELETE"
  })
}

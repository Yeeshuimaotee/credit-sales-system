import type * as User from "./type"
import { request } from "@/http/axios"

/** 获取用户列表 */
export function getUserListApi(params: User.UserListRequest) {
  return request<User.UserListResponse>({
    url: "/admin/users",
    method: "GET",
    params
  })
}

/** 创建用户 */
export function createUserApi(data: User.CreateUserRequest) {
  return request({
    url: "/admin/users",
    method: "POST",
    data
  })
}

/** 更新用户 */
export function updateUserApi(id: number, data: User.UpdateUserRequest) {
  return request({
    url: `/admin/users/${id}`,
    method: "PUT",
    data
  })
}

/** 删除用户 */
export function deleteUserApi(id: number) {
  return request({
    url: `/admin/users/${id}`,
    method: "DELETE"
  })
}

// 用户数据类型
export interface UserInfo {
  id: number
  username: string
  realName: string
  phone: string
  userType: "ADMIN" | "STORE_OWNER" | "FARMER"
  status: 0 | 1
  createTime?: string
}

// 列表请求参数
export interface UserListRequest {
  currentPage: number
  size: number
  username?: string
  userType?: string
  phone?: string
}

// 列表响应
export type UserListResponse = ApiResponseData<{
  list: UserInfo[]
  total: number
}>

// 创建用户请求
export interface CreateUserRequest {
  username: string
  password: string
  realName: string
  phone: string
  userType: "ADMIN" | "STORE_OWNER" | "FARMER"
}

// 更新用户请求
export interface UpdateUserRequest {
  realName?: string
  phone?: string
  status?: 0 | 1
}

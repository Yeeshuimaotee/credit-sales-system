export interface RoleInfo {
  id: number
  roleName: string
  roleCode: string
  description: string
  isSystem: 0 | 1
  createTime?: string
}

export interface RoleListRequest {
  currentPage: number
  size: number
  roleName?: string
}

export type RoleListResponse = ApiResponseData<{
  list: RoleInfo[]
  total: number
}>

export interface CreateRoleRequest {
  roleName: string
  roleCode: string
  description?: string
}

export interface UpdateRoleRequest {
  roleName?: string
  description?: string
}

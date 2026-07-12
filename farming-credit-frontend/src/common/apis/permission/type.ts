// 权限节点（用于树形展示）
export interface PermissionNode {
  id: number
  permissionName: string
  permissionCode: string
  permissionType: "MENU" | "BUTTON"
  parentId: number
  menuPath?: string
  menuIcon?: string
  sortOrder?: number
  children?: PermissionNode[]
}

export type PermissionTreeResponse = ApiResponseData<PermissionNode[]>

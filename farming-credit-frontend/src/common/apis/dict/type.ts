// 字典类型
export interface DictTypeInfo {
  id: number
  typeCode: string
  typeName: string
  description?: string
  status: 0 | 1
  isSystem: 0 | 1
}

export interface DictTypeListRequest {
  currentPage: number
  size: number
  typeCode?: string
  typeName?: string
}

export type DictTypeListResponse = ApiResponseData<{
  list: DictTypeInfo[]
  total: number
}>

export interface CreateDictTypeRequest {
  typeCode: string
  typeName: string
  description?: string
}

export interface UpdateDictTypeRequest {
  typeName?: string
  description?: string
  status?: 0 | 1
}

// 字典项
export interface DictItemInfo {
  id: number
  dictTypeId: number
  itemCode: string
  itemName: string
  itemValue?: string
  sortOrder: number
  parentId?: number
  remark?: string
  status: 0 | 1
}

export interface DictItemListRequest {
  currentPage: number
  size: number
  dictTypeId: number
  itemCode?: string
  itemName?: string
}

export type DictItemListResponse = ApiResponseData<{
  list: DictItemInfo[]
  total: number
}>

export interface CreateDictItemRequest {
  dictTypeId: number
  itemCode: string
  itemName: string
  itemValue?: string
  sortOrder?: number
  parentId?: number
  remark?: string
}

export interface UpdateDictItemRequest {
  itemName?: string
  itemValue?: string
  sortOrder?: number
  remark?: string
  status?: 0 | 1
}

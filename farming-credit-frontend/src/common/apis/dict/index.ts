import type * as Dict from "./type"
import { request } from "@/http/axios"

/** 获取字典类型列表 */
export function getDictTypeListApi(params: Dict.DictTypeListRequest) {
  return request<Dict.DictTypeListResponse>({
    url: "/admin/dict/types",
    method: "GET",
    params
  })
}

/** 创建字典类型 */
export function createDictTypeApi(data: Dict.CreateDictTypeRequest) {
  return request({
    url: "/admin/dict/types",
    method: "POST",
    data
  })
}

/** 更新字典类型 */
export function updateDictTypeApi(id: number, data: Dict.UpdateDictTypeRequest) {
  return request({
    url: `/admin/dict/types/${id}`,
    method: "PUT",
    data
  })
}

/** 删除字典类型 */
export function deleteDictTypeApi(id: number) {
  return request({
    url: `/admin/dict/types/${id}`,
    method: "DELETE"
  })
}

/** 获取字典项列表 */
export function getDictItemListApi(params: Dict.DictItemListRequest) {
  return request<Dict.DictItemListResponse>({
    url: "/admin/dict/items",
    method: "GET",
    params
  })
}

/** 创建字典项 */
export function createDictItemApi(data: Dict.CreateDictItemRequest) {
  return request({
    url: "/admin/dict/items",
    method: "POST",
    data
  })
}

/** 更新字典项 */
export function updateDictItemApi(id: number, data: Dict.UpdateDictItemRequest) {
  return request({
    url: `/admin/dict/items/${id}`,
    method: "PUT",
    data
  })
}

/** 删除字典项 */
export function deleteDictItemApi(id: number) {
  return request({
    url: `/admin/dict/items/${id}`,
    method: "DELETE"
  })
}

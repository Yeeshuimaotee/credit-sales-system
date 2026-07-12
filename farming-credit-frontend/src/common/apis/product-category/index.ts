import { request } from "@/http/axios"

/**
 * 商品分类管理 API
 */

export namespace ProductCategory {
  export interface Category {
    id?: number
    categoryName: string
    categoryCode: string
    description?: string
    sortOrder: number
    status: number
    productCount?: number
  }
}

/** 获取分类列表（树形结构） */
export function getCategoryListApi() {
  return request<ProductCategory.Category[]>({
    url: "/store_owner/categories",
    method: "GET"
  })
}

/** 创建分类 */
export function createCategoryApi(data: ProductCategory.Category) {
  return request({
    url: "/store_owner/categories",
    method: "POST",
    data
  })
}

/** 更新分类 */
export function updateCategoryApi(id: number, data: ProductCategory.Category) {
  return request({
    url: `/store_owner/categories/${id}`,
    method: "PUT",
    data
  })
}

/** 删除分类 */
export function deleteCategoryApi(id: number) {
  return request({
    url: `/store_owner/categories/${id}`,
    method: "DELETE"
  })
}

/** 获取分类下的商品数量 */
export function getCategoryProductCountApi(id: number) {
  return request<number>({
    url: `/store_owner/categories/${id}/product-count`,
    method: "GET"
  })
}

/** 获取分类下的商品列表 */
export function getCategoryProductsApi(id: number) {
  return request<{
    id: number
    productName: string
    specification: string
    unit: string
    stock: number
    status: number
  }[]>({
    url: `/store_owner/categories/${id}/products`,
    method: "GET"
  })
}

/** 获取子分类列表 */
export function getChildrenCategoriesApi(parentId: number) {
  return request<ProductCategory.Category[]>({
    url: `/store_owner/categories/children/${parentId}`,
    method: "GET"
  })
}

import type * as StoreProduct from "./type"
import { request } from "@/http/axios"

/** 获取商品列表 */
export function getProductListApi(params: StoreProduct.ProductListRequest) {
  return request<StoreProduct.ProductListResponse>({
    url: "/store_owner/products",
    method: "GET",
    params
  })
}

/** 获取商品下拉选项（用于新增订单） */
export function getProductSelectApi() {
  return request<{ id: number, productName: string, salePrice: number }[]>({
    url: "/store_owner/products/select",
    method: "GET"
  })
}

/** 创建商品 */
export function createProductApi(data: StoreProduct.CreateProductRequest) {
  return request({
    url: "/store_owner/products",
    method: "POST",
    data
  })
}

/** 更新商品 */
export function updateProductApi(id: number, data: StoreProduct.UpdateProductRequest) {
  return request({
    url: `/store_owner/products/${id}`,
    method: "PUT",
    data
  })
}

/** 删除商品（下架） */
export function deleteProductApi(id: number) {
  return request({
    url: `/store_owner/products/${id}`,
    method: "DELETE"
  })
}

/** 批量检查商品库存 */
export function checkProductStockApi(items: Array<{ productId: number, quantity: number }>) {
  return request<StoreProduct.StockCheckResponse>({
    url: "/store_owner/products/check-stock",
    method: "POST",
    data: { items }
  })
}

/** 获取库存预警商品列表 */
export function getWarningStockApi() {
  return request<any>({
    url: "/store_owner/products/warning-stock",
    method: "GET"
  })
}

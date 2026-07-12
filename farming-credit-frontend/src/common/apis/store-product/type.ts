export interface ProductInfo {
  id: number
  productCode: string
  productName: string
  categoryName: string
  salePrice: number
  stock: number
  minStock: number
  status: 0 | 1
}

export interface ProductListRequest {
  currentPage: number
  size: number
  productName?: string
  categoryId?: number
}

export type ProductListResponse = ApiResponseData<{
  list: ProductInfo[]
  total: number
}>

export interface CreateProductRequest {
  productCode: string
  productName: string
  categoryId: number
  salePrice: number
  costPrice?: number
  stock?: number
  unit?: string
  specification?: string
  description?: string
}

export interface UpdateProductRequest {
  productName?: string
  categoryId?: number
  salePrice?: number
  stock?: number
  status?: 0 | 1
}

export interface StockCheckItem {
  productId: number
  quantity: number
}

export interface StockCheckResult {
  productId: number
  productName: string
  stock: number
  required: number
  sufficient: boolean
}

export type StockCheckResponse = ApiResponseData<StockCheckResult[]>

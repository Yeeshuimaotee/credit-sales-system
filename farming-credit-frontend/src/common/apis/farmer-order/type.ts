export interface FarmerOrderInfo {
  id: number
  orderNo: string
  orderDate: string
  totalAmount: number
  debtAmount: number
  dueDate: string
  orderStatus: string
  storeName: string
}

export interface FarmerOrderListRequest {
  currentPage: number
  size: number
  status?: string
  startDate?: string
  endDate?: string
}

export type FarmerOrderListResponse = ApiResponseData<{
  list: FarmerOrderInfo[]
  total: number
}>

export interface FarmerOrderDetail extends FarmerOrderInfo {
  items: Array<{
    productName: string
    specification: string
    quantity: number
    price: number
    amount: number
  }>
  remark?: string
  createTime: string
  paidAmount?: number
  actualRepayDate?: string
  overdueDays?: number
}

export interface OrderRepaymentRecord {
  id: number
  repaymentNo: string
  repaymentDate: string
  repaymentAmount: number
  repaymentType: string
  beforeDebt?: number
  afterDebt?: number
  remark?: string
}

export type OrderRepaymentListResponse = ApiResponseData<OrderRepaymentRecord[]>
export type FarmerOrderDetailResponse = ApiResponseData<FarmerOrderDetail>

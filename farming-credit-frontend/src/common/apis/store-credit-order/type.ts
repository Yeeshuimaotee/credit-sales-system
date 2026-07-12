export interface CreditOrderInfo {
  id: number
  orderNo: string
  farmerName: string
  orderDate: string
  totalAmount: number
  debtAmount: number
  dueDate: string
  orderStatus: string
  overdueDays?: number
}

export interface CreditOrderListRequest {
  currentPage: number
  size: number
  farmerName?: string
  status?: string
  startDate?: string
  endDate?: string
}

export type CreditOrderListResponse = ApiResponseData<{
  list: CreditOrderInfo[]
  total: number
}>

export interface CreateCreditOrderRequest {
  farmerId: number
  orderDate: string
  dueDate: string
  items: Array<{
    productId: number
    quantity: number
    price: number
  }>
  remark?: string
}

export interface ApproveRequest {
  approved: boolean
  remark?: string
}

export interface RejectRequest {
  reason: string
}

export interface CancelRequest {
  reason: string
}

export interface OrderItem {
  id: number
  orderId: number
  productId: number
  productName: string
  specification: string
  quantity: number
  price: number
  amount: number
}

export interface OrderDetail {
  id: number
  orderNo: string
  farmerId: number
  farmerName?: string
  orderDate: string
  dueDate: string
  totalAmount: number
  paidAmount: number
  debtAmount: number
  orderStatus: string
  paymentStatus?: string
  overdueDays?: number
  overdueFee?: number
  seasonalFlag?: number
  invoiceType?: string
  remark: string
  creatorName: string
  approverName?: string
  approveTime?: string
  cancelReason?: string
  createTime: string
  items: OrderItem[]
}

export type OrderDetailResponse = ApiResponseData<OrderDetail>

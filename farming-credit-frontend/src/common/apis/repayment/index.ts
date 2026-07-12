import { request } from "@/http/axios"

/**
 * 还款管理 API
 */

export namespace Repayment {
  export interface RepaymentRecord {
    id?: number
    orderId: number
    farmerId: number
    repaymentAmount: number
    repaymentDate: string
    repaymentType: string
    remark?: string
  }

  export interface CreateRepaymentRequest {
    orderId: number
    farmerId: number
    repaymentAmount: number
    repaymentDate: string
    repaymentType: string
    remark?: string
  }
}

/** 创建还款记录 */
export function createRepaymentApi(data: Repayment.CreateRepaymentRequest) {
  return request({
    url: "/store_owner/repayments",
    method: "POST",
    data
  })
}

/** 获取还款记录列表 */
export function getRepaymentListApi(params: {
  page?: number
  size?: number
  farmerId?: number
  startDate?: string
  endDate?: string
}) {
  return request({
    url: "/store_owner/repayments",
    method: "GET",
    params
  })
}

/** 获取订单的还款记录 */
export function getRepaymentsByOrderIdApi(orderId: number) {
  return request({
    url: `/store_owner/repayments/order/${orderId}`,
    method: "GET"
  })
}

/** 根据农户 ID 获取还款记录 */
export function getRepaymentsByFarmerIdApi(farmerId: number, current: number, size: number) {
  return request({
    url: `/store_owner/repayments/farmer/${farmerId}`,
    method: "GET",
    params: { current, size }
  })
}

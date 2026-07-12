export interface StoreFarmerInfo {
  id: number
  farmerName: string
  phone: string
  village: string
  totalCreditLimit: number
  totalDebt: number
  creditLevel: string
  status: 0 | 1
  idCard?: string
  address?: string
  createTime?: string
}

export interface StoreFarmerListRequest {
  page: number
  size: number
  farmerName?: string
  phone?: string
  village?: string
}

export type StoreFarmerListResponse = ApiResponseData<{
  records: StoreFarmerInfo[]
  total: number
}>

export interface SetCreditRequest {
  creditLimit: number
}

export interface FarmerCreditInfo {
  farmerId: number
  totalCreditLimit: number
  usedCredit: number
  availableCredit: number
}

export type FarmerCreditInfoResponse = ApiResponseData<FarmerCreditInfo>

export interface LoginRequestData {
  /** 用户名 */
  username: string
  /** 密码 */
  password: string
  /** 验证码ID */
  captchaKey: string
  /** 用户输入的验证码 */
  captchaCode: string
  /** 角色 */
  role?: string
}

export interface CaptchaResponseDTO {
  captchaCode: string // UUID key
  captchaImage: string // Base64图片
  expireTime: number
}

export interface RegisterRequestData {
  username: string
  password: string
  captchaKey: string
  captchaCode: string
  role: string // 'farmer' 或 'store_owner'
  realName?: string // 可选，真实姓名
  phone?: string // 可选，手机号
}

export type CaptchaResponseData = ApiResponseData<CaptchaResponseDTO>

export type LoginResponseData = ApiResponseData<{ token: string }>

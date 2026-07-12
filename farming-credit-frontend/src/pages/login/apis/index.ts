import type * as Auth from "./type"
import { request } from "@/http/axios"

/** 获取登录验证码 */
export function getCaptchaApi() {
   return request<Auth.CaptchaResponseData>({
    url: "/auth/captcha",
    method: "get"
  })
}

/** 登录并返回 Token */
export function loginApi(data: Auth.LoginRequestData) {
  return request<Auth.LoginResponseData>({
    url: "/auth/login",
    method: "post",
    data
  })
}

/** 注册账号 */
export function registerApi(data: Auth.RegisterRequestData) {
  return request({
    url: "/auth/register",
    method: "post",
    data
  })
}

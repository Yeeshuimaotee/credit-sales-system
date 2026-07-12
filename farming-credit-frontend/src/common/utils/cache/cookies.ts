// 统一处理 Cookie

import { CacheKey } from "@@/constants/cache-key"
import Cookies from "js-cookie"

export function getToken() {
  return Cookies.get(CacheKey.TOKEN)
}

export function setToken(token: string) {
  Cookies.set(CacheKey.TOKEN, token)
}

export function removeToken() {
  Cookies.remove(CacheKey.TOKEN)
}

export function getRoles(): string[] {
  const rolesStr = Cookies.get(CacheKey.ROLES)
  try {
    return rolesStr ? JSON.parse(rolesStr) : []
  } catch (error) {
    console.error("解析 roles 失败:", error)
    return []
  }
}

export function setRoles(roles: string[]) {
  Cookies.set(CacheKey.ROLES, JSON.stringify(roles))
}

export function removeRoles() {
  Cookies.remove(CacheKey.ROLES)
}

import { getCurrentUserApi } from "@@/apis/users"
import { setRoles as _setRoles, setToken as _setToken, getRoles, getToken, removeRoles, removeToken } from "@@/utils/cache/cookies"

import { pinia } from "@/pinia"
import { resetRouter, router } from "@/router"
import { routerConfig } from "@/router/config"
import { usePermissionStore } from "./permission"
import { useSettingsStore } from "./settings"

import { useTagsViewStore } from "./tags-view"

console.log('%c👤 [userStore] 开始定义 Store', 'color: #67c23a; font-weight: bold; font-size: 14px;')

export const useUserStore = defineStore("user", () => {
  console.log('%c👤 [userStore] defineStore 回调执行（初始化）', 'color: #67c23a;')

  const token = ref<string>(getToken() || "")
  const roles = ref<string[]>(getRoles() || [])
  const username = ref<string>("")
  const userInfo = ref<any>({})
  const tagsViewStore = useTagsViewStore()
  const settingsStore = useSettingsStore()

  console.log('  初始 token:', token.value ? '有' : '无')
  console.log('  初始 roles:', roles.value)
  console.log('  初始 userInfo:', userInfo.value)

  const mainRole = computed(() => roles.value.length > 0 ? roles.value[0] : "")

  const setToken = (value: string) => {
    _setToken(value)
    token.value = value
  }

  const setRole = (role: string) => {
    _setRoles([role])
    roles.value = [role]
  }

  const setRoles = (newRoles: string[]) => {
    _setRoles(newRoles)
    roles.value = newRoles
  }

  const getInfo = async () => {
    console.log('%c🔍 [userStore] getInfo 开始执行', 'color: #409eff; font-weight: bold;')
    console.log('  调用栈:', new Error().stack?.split('\n')[2])

    try {
      const { data } = await getCurrentUserApi()
      console.log('%c✅ [userStore] API 返回成功', 'color: #67c23a;')
      console.log('  完整数据:', data)

      username.value = data.username
      userInfo.value = data
      roles.value = data.roles?.length > 0 ? data.roles : routerConfig.defaultRoles

      console.log('  username 设置为:', username.value)
      console.log('  userInfo 设置为:', userInfo.value)
      console.log('  roles 设置为:', roles.value)
    } catch (error) {
      console.error('%c❌ [userStore] 获取用户信息失败', 'color: #f56c6c;', error)
      throw error
    }
  }

  const logout = () => {
    const permissionStore = usePermissionStore()
    permissionStore.addRoutes.forEach((route) => {
      if (route.name && router.hasRoute(route.name)) {
        router.removeRoute(route.name)
      }
    })
    resetRouter()
    removeToken()
    removeRoles()
    token.value = ""
    roles.value = []
    username.value = ""
    userInfo.value = {}
    resetRouter()
    resetTagsView()
  }

  const resetToken = () => {
    removeToken()
    removeRoles()
    token.value = ""
    roles.value = []
    username.value = ""
    userInfo.value = {}
  }

  const resetTagsView = () => {
    if (!settingsStore.cacheTagsView) {
      tagsViewStore.delAllVisitedViews()
      tagsViewStore.delAllCachedViews()
    }
  }

  return {
    token,
    roles,
    username,
    userInfo,
    mainRole,
    setToken,
    getInfo,
    setRole,
    setRoles,
    logout,
    resetToken
  }
})

export function useUserStoreOutside() {
  return useUserStore(pinia)
}

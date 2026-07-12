import type { Router } from "vue-router"
import { setRouteChange } from "@@/composables/useRouteListener"
import { useTitle } from "@@/composables/useTitle"
import { getToken } from "@@/utils/cache/cookies"
import { ElMessage } from "element-plus"
import NProgress from "nprogress"
import { usePermissionStore } from "@/pinia/stores/permission"
import { useUserStore } from "@/pinia/stores/user"
import { routerConfig } from "@/router/config"
import { isWhiteList } from "@/router/whitelist"

NProgress.configure({ showSpinner: false })
const { setTitle } = useTitle()
const LOGIN_PATH = "/login"

export function registerNavigationGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    console.log('[Router Guard] beforeEach 被触发，to:', to.path, 'from:', from.path)
    NProgress.start()
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    console.log('[Router Guard] 当前 token:', !!getToken())
    console.log('[Router Guard] userStore.roles:', userStore.roles)
    console.log('[Router Guard] userStore.userInfo:', userStore.userInfo)

    if (!getToken()) {
      if (isWhiteList(to)) {
        console.log('[Router Guard] 在白名单中，允许通过')
        return true
      }
      console.log('[Router Guard] 无token，跳转到登录页')
      return `${LOGIN_PATH}?redirect=${encodeURIComponent(to.fullPath)}`
    }

    // 已登录用户访问登录页的处理
    if (to.path === LOGIN_PATH) {
      console.log('[Router Guard] 已登录但访问登录页')
      // 确保用户角色信息已加载
      if (userStore.roles.length === 0) {
        try {
          console.log('[Router Guard] 调用 getInfo()')
          await userStore.getInfo()
        } catch (error) {
          // 获取用户信息失败，说明 token 无效，登出后跳转到登录页
          userStore.resetToken()
          ElMessage.error("身份验证失败，请重新登录")
          return LOGIN_PATH
        }
      }
      const role = userStore.mainRole
      if (role) {
        console.log('[Router Guard] 跳转到角色dashboard:', role)
        return `/${role}/dashboard`
      } else {
        // 如果没有角色，则登出并返回登录页
        userStore.resetToken()
        ElMessage.error("用户角色不存在，请重新登录")
        return LOGIN_PATH
      }
    }

    if (!permissionStore.dynamicRoutesAdded) {
      console.log('[Router Guard] 动态路由未添加，开始处理')
      try {
        if (userStore.roles.length === 0) {
          console.log('[Router Guard] 无roles，调用 getInfo()')
          await userStore.getInfo()
        }
        const roles = userStore.roles
        console.log('[Router Guard] 获取到的 roles:', roles)
        routerConfig.dynamic
          ? permissionStore.setRoutes(roles)
          : permissionStore.setAllRoutes()
        permissionStore.addDynamicRoutesToRouter(router)
        console.log('[Router Guard] 动态路由添加完成，替换路由')
        return { ...to, replace: true }
      } catch (error) {
        userStore.resetToken()
        ElMessage.error("身份验证失败，请重新登录")
        return LOGIN_PATH
      }
    }

    const hasRoles = userStore.roles.length !== 0
    if (!hasRoles) {
      console.log('[Router Guard] hasRoles 为 false，调用 getInfo()')
      try {
        await userStore.getInfo()
        const roles = userStore.roles
        console.log("获取到的角色:", roles)
        routerConfig.dynamic ? permissionStore.setRoutes(roles) : permissionStore.setAllRoutes()
        console.log("添加的动态路由:", permissionStore.addRoutes)
        permissionStore.addRoutes.forEach(route => router.addRoute(route))
        return { ...to, replace: true }
      } catch (error) {
        userStore.resetToken()
        ElMessage.error((error as Error).message || "获取用户信息失败")
        return LOGIN_PATH
      }
    }

    console.log('[Router Guard] 所有检查通过，允许访问')
    return true
  })

  router.afterEach((to) => {
    console.log('[Router Guard] afterEach 被触发，to:', to.path)
    setRouteChange(to)
    setTitle(to.meta.title)
    NProgress.done()
  })
}

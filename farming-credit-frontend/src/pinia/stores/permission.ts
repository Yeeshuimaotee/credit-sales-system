import type { Router, RouteRecordRaw } from "vue-router"

import { pinia } from "@/pinia"
import { constantRoutes, dynamicRoutes } from "@/router"
import { routerConfig } from "@/router/config"
import { flatMultiLevelRoutes } from "@/router/helper"

function generateRouteName(route: RouteRecordRaw, parentPath = ""): string {
  const path = route.path || ""
  // 将路径中的非字母数字替换为下划线，生成唯一名称
  let name = (parentPath + path).replace(/[^a-z0-9]/gi, "_")
  name = name.replace(/_+/g, "_").replace(/^_|_$/g, "") // 去除多余下划线
  if (!name) name = `route_${Math.random().toString(36).substr(2, 8)}`
  return name
}

function markAndNameRoute(route: RouteRecordRaw, parentPath = "") {
  if (!route.name) {
    route.name = generateRouteName(route, parentPath)
  }
  route.meta = route.meta || {}
  route.meta._dynamic = true // 标记为动态路由
  if (route.children) {
    route.children.forEach(child => markAndNameRoute(child, route.path))
  }
}

// ==================== 修改点：优化 hasPermission 逻辑 ====================
function hasPermission(roles: string[], route: RouteRecordRaw): boolean {
  // 1. 如果路由自身定义了 roles，检查是否匹配
  if (route.meta?.roles) {
    return roles.some(role => route.meta?.roles?.includes(role))
  }
  // 2. 如果没有 roles 但有子路由，则子路由已递归过滤，检查子路由是否非空
  if (route.children && route.children.length > 0) {
    return true // 有可访问的子路由，父路由应保留（用于菜单结构）
  }
  // 3. 如果没有 roles 且没有子路由，但它是重定向路由（用于导航），则保留
  if (route.redirect) {
    return true
  }
  // 4. 其他情况（无 roles、无子路由、无重定向）不保留
  return false
}
// ==================== 修改点结束 ====================

function filterDynamicRoutes(routes: RouteRecordRaw[], roles: string[]) {
  const res: RouteRecordRaw[] = []
  routes.forEach((route) => {
    const tempRoute = { ...route }
    // 先递归过滤子路由
    if (tempRoute.children) {
      tempRoute.children = filterDynamicRoutes(tempRoute.children, roles)
    }
    // 再根据过滤后的状态判断当前路由是否保留
    if (hasPermission(roles, tempRoute)) {
      res.push(tempRoute)
    }
  })
  return res
}

export const usePermissionStore = defineStore("permission", () => {
  // 可访问的路由
  const routes = ref<RouteRecordRaw[]>([])

  // 有访问权限的动态路由
  const addRoutes = ref<RouteRecordRaw[]>([])

  // 标志位：动态路由是否已添加到 Router 实例
  const dynamicRoutesAdded = ref(false)

  // 根据角色生成可访问的 Routes
  const setRoutes = (roles: string[]) => {
    console.log("dynamicRoutes 详情:", dynamicRoutes.map(r => ({
      path: r.path,
      name: r.name,
      roles: r.meta?.roles
    })))

    const accessedRoutes = filterDynamicRoutes(dynamicRoutes, roles)
    console.log("【过滤后】accessedRoutes 数量:", accessedRoutes.length)
    accessedRoutes.forEach(route => console.log("  路由名:", route.name))
    set(accessedRoutes)
    console.log("生成的动态路由:", routes)
    dynamicRoutesAdded.value = false
  }

  // 所有路由（用于开发/调试）
  const setAllRoutes = () => {
    set(dynamicRoutes)
    dynamicRoutesAdded.value = false
  }

  const addDynamicRoutesToRouter = (router: Router) => {
    if (dynamicRoutesAdded.value) return

    // 移除可能残留的旧动态路由
    router.getRoutes().forEach((route) => {
      if (route.meta?._dynamic && route.name) {
        router.removeRoute(route.name)
      }
    })

    // 添加当前动态路由
    addRoutes.value.forEach((route) => {
      router.addRoute(route)
    })

    dynamicRoutesAdded.value = true
  }

  // 统一设置
  const set = (accessedRoutes: RouteRecordRaw[]) => {
    accessedRoutes.forEach(route => markAndNameRoute(route))
    routes.value = constantRoutes.concat(accessedRoutes)
    addRoutes.value = routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(accessedRoutes) : accessedRoutes
  }

  return {
    routes,
    addRoutes,
    dynamicRoutesAdded,
    setRoutes,
    setAllRoutes,
    addDynamicRoutesToRouter
  }
})

export function usePermissionStoreOutside() {
  return usePermissionStore(pinia)
}

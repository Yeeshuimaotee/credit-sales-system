import type { RouteRecordRaw } from "vue-router"
import { createRouter } from "vue-router"
import { routerConfig } from "@/router/config"
import { registerNavigationGuard } from "@/router/guard"
import { flatMultiLevelRoutes } from "./helper"

const Layouts = () => import("@/layouts/index.vue")

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/login",
    meta: { hidden: true }
  },
  {
    path: "/redirect",
    component: Layouts,
    meta: { hidden: true },
    children: [
      { path: ":path(.*)", component: () => import("@/pages/redirect/index.vue") }
    ]
  },

  {
    path: "/403",
    component: () => import("@/pages/error/403.vue"),
    meta: { hidden: true }
  },
  {
    path: "/order/detail/:orderId",
    name: "OrderDetail",
    component: () => import("@/pages/farmer/orders/OrderDetail.vue")
  },
  {
    path: "/404",
    component: () => import("@/pages/error/404.vue"),
    meta: { hidden: true },
    alias: "/:pathMatch(.*)*"
  },
  {
    path: "/login",
    component: () => import("@/pages/login/index.vue"),
    meta: { hidden: true }
  },
  {
    path: "/register",
    component: () => import("@/pages/register/index.vue"),
    meta: { hidden: true }
  }

]

export const dynamicRoutes: RouteRecordRaw[] = [
  { path: "/admin", redirect: "/admin/dashboard", meta: { hidden: true } },
  { path: "/farmer", redirect: "/farmer/dashboard", meta: { hidden: true } },
  { path: "/store_owner", redirect: "/store_owner/dashboard", meta: { hidden: true } },

  // ADMIN 特定路由 - 根据图 3-4 系统管理员用例图（7 个用例）
  {
    path: "/admin/dashboard",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/admin/dashboard/index.vue"),
        name: "AdminDashboard",
        meta: { title: "监控系统状态", elIcon: "Monitor", roles: ["admin"] }
      }
    ]
  },
  // ① 管理用户账户
  {
    path: "/admin/users",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/admin/users/index.vue"),
        name: "UserManagement",
        meta: { title: "管理用户账户", elIcon: "User", roles: ["admin"] }
      }
    ]
  },
  // ② 分配角色权限
  {
    path: "/admin/roles",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/admin/roles/index.vue"),
        name: "RoleManagement",
        meta: { title: "角色管理", elIcon: "Avatar", roles: ["admin"] }
      }
    ]
  },
  // ⑤ 查看操作日志
  {
    path: "/admin/logs",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/admin/logs/index.vue"),
        name: "SystemLogs",
        meta: { title: "查看操作日志", elIcon: "Document", roles: ["admin"] }
      }
    ]
  },
  // ④ 监控系统状态（已在 dashboard 中实现）
  // ⑥ 备份与恢复数据
  {
    path: "/admin/backup",
    name: "AdminBackupWrapper",
    component: Layouts,
    meta: { hidden: true },
    children: [
      {
        path: "",
        component: () => import("@/pages/admin/backup/index.vue"),
        name: "AdminBackup",
        meta: { title: "备份与恢复数据", elIcon: "Files", roles: ["admin"] }
      }
    ]
  },

  // FARMER 特定路由 - 根据图 3-3 农户用例图（4 个用例）
  {
    path: "/farmer/dashboard",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/farmer/dashboard/index.vue"),
        name: "FarmerDashboard",
        meta: { title: "查看个人欠款总览", elIcon: "Odometer", roles: ["farmer"] }
      }
    ]
  },
  // 查看历史赊销单
  {
    path: "/farmer/orders",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/farmer/orders/index.vue"),
        name: "FarmerOrders",
        meta: { title: "查看历史赊销单", elIcon: "ShoppingCart", roles: ["farmer"] }
      }
    ]
  },
  // ⑥ 查看还款记录
  {
    path: "/farmer/repayments",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/farmer/repayments/index.vue"),
        name: "FarmerRepayments",
        meta: { title: "查看还款记录", elIcon: "Money", roles: ["farmer"] }
      }
    ]
  },
  // ⑦ 消息中心
  {
    path: "/farmer/messages",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/farmer/messages/index.vue"),
        name: "FarmerMessages",
        meta: { title: "消息中心", elIcon: "Message", roles: ["farmer"] }
      }
    ]
  },

  // STORE_OWNER 特定路由 - 根据图 3-2 店主用例图（9 个用例）
  {
    path: "/store_owner/dashboard",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/dashboard/index.vue"),
        name: "StoreOwnerDashboard",
        meta: { title: "查询统计报表", elIcon: "DataAnalysis", roles: ["store_owner"] }
      }
    ]
  },
  // ① 管理农户档案
  {
    path: "/store_owner/farmers",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/farmers/index.vue"),
        name: "StoreOwnerFarmers",
        meta: { title: "管理农户档案", elIcon: "User", roles: ["store_owner"] }
      }
    ]
  },
  // ② 管理商品信息
  {
    path: "/store_owner/products",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/products/index.vue"),
        name: "StoreOwnerProducts",
        meta: { title: "管理商品信息", elIcon: "Goods", roles: ["store_owner"] }
      }
    ]
  },
  // 商品分类管理
  {
    path: "/store_owner/categories",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/categories/index.vue"),
        name: "StoreOwnerCategories",
        meta: { title: "商品分类管理", elIcon: "Menu", roles: ["store_owner"] }
      }
    ]
  },
  // ③ 赊销订单
  {
    path: "/store_owner/credit-orders",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/credit-orders/index.vue"),
        name: "StoreOwnerCreditOrders",
        meta: { title: "赊销订单", elIcon: "ShoppingCart", roles: ["store_owner"] }
      }
    ]
  },
  // ⑤ 登记回款
  {
    path: "/store_owner/repayments",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/repayments/index.vue"),
        name: "StoreOwnerRepayments",
        meta: { title: "登记回款", elIcon: "Money", roles: ["store_owner"] }
      }
    ]
  },
  // ⑦ 查看逾期预警
  {
    path: "/store_owner/overdue-alerts",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/overdue-alerts/index.vue"),
        name: "StoreOwnerOverdueAlerts",
        meta: { title: "查看逾期预警", elIcon: "Warning", roles: ["store_owner"] }
      }
    ]
  },
  // ⑧ 管理信用评估
  {
    path: "/store_owner/credit-evaluation",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/credit-evaluation/index.vue"),
        name: "StoreOwnerCreditEvaluation",
        meta: { title: "管理信用评估", elIcon: "Medal", roles: ["store_owner"] }
      }
    ]
  },
  // 信用评估配置
  {
    path: "/store_owner/credit-eval-config",
    component: Layouts,
    children: [
      {
        path: "",
        component: () => import("@/pages/store_owner/credit-eval-config/index.vue"),
        name: "StoreOwnerCreditEvalConfig",
        meta: { title: "信用评估配置", elIcon: "Setting", roles: ["store_owner"] }
      }
    ]
  },
]

export const router = createRouter({
  history: routerConfig.history,
  routes: routerConfig.thirdLevelRouteCache ? flatMultiLevelRoutes(constantRoutes) : constantRoutes
})

export function resetRouter() {
  try {
    router.getRoutes().forEach((route) => {
      const { name, meta } = route
      if (name && meta.roles?.length) {
        router.hasRoute(name) && router.removeRoute(name)
      }
    })
  } catch {
    location.reload()
  }
}

registerNavigationGuard(router)

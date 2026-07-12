/* eslint-disable perfectionist/sort-imports */

// core
import { pinia } from "@/pinia"
import { router } from "@/router"
import { installPlugins } from "@/plugins"
import App from "@/App.vue"
// css
import "normalize.css"
import "nprogress/nprogress.css"
import "element-plus/theme-chalk/dark/css-vars.css"
import "vxe-table/lib/style.css"
import "@@/assets/styles/index.scss"
import "virtual:uno.css"

// 全局样式：审核和拒绝对话框样式（直接覆盖 el-message-box）
const style = document.createElement("style")
style.textContent = `
/* 通用 MessageBox 样式优化 */
.el-message-box {
  padding: 0 !important;
}
.el-message-box__header {
  padding: 20px 20px 15px 20px !important;
  border-bottom: 1px solid #ebeef5 !important;
}
.el-message-box__title {
  font-size: 18px !important;
  font-weight: 600 !important;
  color: #303133 !important;
}
.el-message-box__content {
  padding: 20px !important;
  font-size: 14px !important;
  line-height: 2 !important;
}
.el-message-box__content strong {
  font-weight: 600 !important;
  color: #606266;
}
.el-message-box__input {
  margin-top: 15px !important;
}
.el-message-box__input .el-textarea__inner {
  min-height: 100px !important;
  font-size: 14px !important;
}
.el-message-box__btns {
  padding: 15px 20px 20px !important;
  border-top: 1px solid #ebeef5 !important;
}
`
document.head.appendChild(style)

// 创建应用实例
const app = createApp(App)

// 安装插件（全局组件、自定义指令等）
installPlugins(app)

// 安装 pinia 和 router
app.use(pinia).use(router)

// router 准备就绪后挂载应用
router.isReady().then(() => {
  app.mount("#app")
})

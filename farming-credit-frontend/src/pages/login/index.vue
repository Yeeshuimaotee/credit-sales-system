<script lang="ts" setup>
import type { FormInstance, FormRules } from "element-plus"
import type { LoginRequestData } from "./apis/type"
import {
  ArrowLeft,
  Avatar,
  Key,
  Loading,
  Lock,
  Picture,
  Setting,
  Shop,
  User
} from "@element-plus/icons-vue"
import { ElMessage } from "element-plus"
import { computed, onMounted, reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { usePermissionStore } from "@/pinia/stores/permission"
import { useSettingsStore } from "@/pinia/stores/settings"
import { useUserStore } from "@/pinia/stores/user"
import { getCaptchaApi, loginApi } from "./apis"
import { useFocus } from "./composables/useFocus"

// 路由相关
const route = useRoute()
const router = useRouter()

// Store
const userStore = useUserStore()
const settingsStore = useSettingsStore()

// Focus 相关
const { isFocus, handleBlur, handleFocus } = useFocus()

// 状态
const showRoleSelect = ref(false) // 显示角色选择界面
const showLoginForm = ref(false) // 显示登录表单
const selectedLoginType = ref("") // 登录类型：'farmer', 'store_admin'
const selectedRole = ref("") // 具体角色：'farmer', 'store_owner', 'admin'
const darkMode = ref(false)
const loading = ref(false)
const codeUrl = ref("")
const captchaLoading = ref(false)
const rememberPassword = ref(false)
const captchaKey = ref("")
const captchaError = ref(false) // 验证码错误标记
const captchaErrorMessage = ref("") // 验证码错误信息

// 表单引用
const loginFormRef = ref<FormInstance>()

// 表单数据
const loginFormData: LoginRequestData = reactive({
  username: "",
  password: "",
  captchaCode: "",
  captchaKey: ""
})

// 计算属性
const loginRoleText = computed(() => {
  switch (selectedRole.value) {
    case "farmer": return "农户登录"
    case "store_owner": return "店主登录"
    case "admin": return "管理员登录"
    default: return "登录系统"
  }
})

const loginRoleTagType = computed(() => {
  switch (selectedRole.value) {
    case "farmer": return "success"
    case "store_owner": return "primary"
    case "admin": return "warning"
    default: return "info"
  }
})

const usernamePlaceholder = computed(() => {
  switch (selectedRole.value) {
    case "farmer": return "请输入农户用户名"
    case "store_owner": return "请输入店主用户名"
    case "admin": return "请输入管理员用户名"
    default: return "请输入用户名"
  }
})

// 表单验证规则
const loginFormRules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 2, max: 20, message: "用户名长度应在 2 到 20 个字符之间", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 8, max: 16, message: "密码长度应在 8 到 16 个字符之间", trigger: "blur" }
  ],
  captchaCode: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { min: 4, max: 7, message: "验证码长度应为 4 到 7 个字符", trigger: "blur" }
  ]
}

// 方法
function selectLoginType(type: string) {
  selectedLoginType.value = type

  if (type === "farmer") {
    // 农户直接进入登录表单
    selectedRole.value = "farmer"
    showLoginForm.value = true
    // 不再自动填充默认用户名，让用户自己输入
    // loginFormData.username = "wangdashan"
    // loginFormData.password = "88888888"
  } else if (type === "store_admin") {
    // 店主/管理员进入角色选择界面
    showRoleSelect.value = true
  }

  // 重置验证码错误状态
  captchaError.value = false
  captchaErrorMessage.value = ""
  createCode()
}

function selectRole(role: string) {
  selectedRole.value = role
  showRoleSelect.value = false
  showLoginForm.value = true

  // 清空表单字段，不再自动填充默认值
  loginFormData.username = ""
  loginFormData.password = ""
  loginFormData.captchaCode = ""

  // 重置验证码错误状态
  captchaError.value = false
  captchaErrorMessage.value = ""

  // 获取验证码
  createCode()
}

function backToTypeSelect() {
  showRoleSelect.value = false
  showLoginForm.value = false
  selectedLoginType.value = ""
  selectedRole.value = ""
  loginFormData.username = ""
  loginFormData.password = ""
  loginFormData.captchaCode = ""
  // 重置验证码错误状态
  captchaError.value = false
  captchaErrorMessage.value = ""
}

function backToPreviousStep() {
  if (selectedLoginType.value === "farmer") {
    // 农户直接返回类型选择
    backToTypeSelect()
  } else if (selectedLoginType.value === "store_admin") {
    // 店主/管理员返回角色选择
    showLoginForm.value = false
    showRoleSelect.value = true
  }
}

// 注册跳转
function goToRegister() {
  if (!selectedRole.value || selectedRole.value === "admin") {
    ElMessage.warning("当前身份不支持注册")
    return
  }
  // 跳转到注册页面，并携带角色参数
  router.push({ path: "/register", query: { role: selectedRole.value } })
}

async function handleLogin() {
  if (!loginFormRef.value) return

  // 先重置错误状态
  captchaError.value = false
  captchaErrorMessage.value = ""

  try {
    // 表单验证
    const valid = await loginFormRef.value.validate()
    if (!valid) {
      ElMessage.error("请正确填写表单信息")
      return
    }

    // 检查是否有验证码key
    if (!captchaKey.value) {
      ElMessage.error("验证码已过期，请刷新验证码")
      createCode()
      return
    }

    // 校验验证码是否为空
    if (!loginFormData.captchaCode.trim()) {
      captchaError.value = true
      captchaErrorMessage.value = "请输入验证码"
      return
    }

    loading.value = true

    // 添加角色信息到请求数据
    const loginData = {
      username: loginFormData.username,
      password: loginFormData.password,
      captchaKey: captchaKey.value,
      captchaCode: loginFormData.captchaCode,
      role: selectedRole.value
    }

    // 调用登录API
    const response = await loginApi(loginData)

    if (response.code !== 200) {
      throw new Error(response.message || "登录失败")
    }

    // 保存 token 和角色信息
    userStore.setToken(response.data.token)
    userStore.setRole(selectedRole.value)

    // 获取用户详细信息（重要！否则 userInfo 为空）
    await userStore.getInfo()

    const permissionStore = usePermissionStore()
    // 根据角色生成可访问的动态路由
    permissionStore.setRoutes([selectedRole.value])
    // 将动态路由添加到 Router 实例（内部会处理移除旧路由和设置标志位）
    permissionStore.addDynamicRoutesToRouter(router)
    // 等待 nextTick 确保路由更新完成
    await nextTick()

    // 根据角色跳转到不同页面
    let redirectPath = "/"
    switch (selectedRole.value) {
      case "farmer":
        redirectPath = "/farmer/dashboard"
        break
      case "store_owner":
        redirectPath = "/store_owner/dashboard"
        break
      case "admin":
        redirectPath = "/admin/dashboard"
        break
    }

    // 使用命名路由跳转
    let routeName = ""
    switch (selectedRole.value) {
      case "admin":
        routeName = "AdminDashboard"
        break
      case "store_owner":
        routeName = "Store_ownerDashboard"
        break
      case "farmer":
        routeName = "FarmerDashboard"
        break
    }

    if (routeName && router.hasRoute(routeName)) {
      await router.push({ name: routeName })
      ElMessage.success("登录成功！")
    } else {
      await router.push(redirectPath)
      ElMessage.success("登录成功！")
    }
  } catch (error: any) {
    console.log("登录捕获的 error:", error)
    console.log("error.message:", error.message)

    // 判断错误类型
    const errorMessage = error.message || "登录失败"

    // 检查是否是验证码错误（通过错误信息判断）
    if (errorMessage.includes("验证码") || errorMessage.includes("captcha") || errorMessage.includes("Captcha")) {
      // 验证码错误：在输入框下方显示错误提示
      captchaError.value = true
      captchaErrorMessage.value = errorMessage
    } else {
      // 其他错误：弹出 message 提示
      console.log("准备执行 window.alert, errorMessage:", errorMessage)
      window.alert(errorMessage)
      console.log("window.alert 执行完成")
    }

    // 登录失败后清空验证码
    loginFormData.captchaCode = ""

    // 登录失败，重新获取验证码
    createCode()
  } finally {
    loading.value = false
  }
}

async function createCode() {
  // 重置错误状态
  captchaError.value = false
  captchaErrorMessage.value = ""

  try {
    captchaLoading.value = true
    loginFormData.captchaCode = ""
    codeUrl.value = ""
    captchaKey.value = ""

    const response = await getCaptchaApi()

    if (response.code === 200) {
      // 保存验证码key和图片
      captchaKey.value = response.data.captchaCode
      codeUrl.value = response.data.captchaImage
    } else {
      throw new Error(response.message || "获取验证码失败")
    }
  } catch (error: any) {
    // 检查是否是网络错误
    if (error.message && error.message.includes("Network")) {
      console.warn("网络错误，将自动重试验证码")
    } else if (error.response) {
      ElMessage.error(`服务器错误: ${error.response.status} - ${error.response.data?.message || "未知错误"}`)
    } else {
      ElMessage.error(`获取验证码失败: ${error.message || "未知错误"}`)
    }
  } finally {
    captchaLoading.value = false
  }
}

function toggleDarkMode(value: boolean) {
  if (value) {
    document.documentElement.classList.add("dark")
  } else {
    document.documentElement.classList.remove("dark")
  }
}

// 初始化
onMounted(() => {
  createCode()
})
</script>

<template>
  <div class="login-container">
    <!-- 切换主题按钮 -->
    <!-- <div v-if="settingsStore.showThemeSwitch" class="theme-switch-wrapper">
      <el-switch
        v-model="darkMode"
        class="theme-switch"
        :active-icon="Sunny"
        :inactive-icon="Moon"
        inline-prompt
        size="large"
        @change="toggleDarkMode"
      />
    </div> -->

    <!-- 登录类型选择界面 -->
    <div v-if="!showRoleSelect && !showLoginForm" class="type-select-container">
      <el-card class="type-select-card" shadow="hover">
        <!-- 系统标题 -->
        <div class="system-header">
          <img src="@@/assets/images/layouts/logo-text-2.png" alt="系统logo" class="system-logo">
          <h1 class="system-title">
            乡镇农资店赊销与回款管理系统
          </h1>
          <p class="system-subtitle">
            请选择您的身份类型进行登录
          </p>
        </div>

        <!-- 登录类型选择区域 -->
        <div class="type-select-content">
          <!-- 农户登录按钮 -->
          <el-card
            class="type-card type-card-farmer"
            shadow="always"
            :body-style="{ padding: '40px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }"
            @click="selectLoginType('farmer')"
          >
            <div class="type-icon-wrapper">
              <el-icon class="type-icon" :size="70">
                <User />
              </el-icon>
            </div>
            <h2 class="type-title">
              农户登录
            </h2>
            <p class="type-desc">
              作为农户登录系统
            </p>
            <el-tag class="type-tag" type="success" effect="dark">
              点击进入
            </el-tag>
          </el-card>

          <!-- 分隔线 -->
          <div class="divider">
            <el-divider direction="vertical" class="divider-line" />
            <span class="divider-text">或</span>
            <el-divider direction="vertical" class="divider-line" />
          </div>

          <!-- 店主/管理员登录按钮 -->
          <el-card
            class="type-card type-card-admin"
            shadow="always"
            :body-style="{ padding: '40px 30px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }"
            @click="selectLoginType('store_admin')"
          >
            <div class="type-icon-wrapper">
              <el-icon class="type-icon" :size="70">
                <Avatar />
              </el-icon>
            </div>
            <h2 class="type-title">
              店主/管理员
            </h2>
            <p class="type-desc">
              作为店主或管理员登录系统
            </p>
            <el-tag class="type-tag" type="primary" effect="dark">
              点击进入
            </el-tag>
          </el-card>
        </div>

        <!-- 底部提示 -->
        <div class="type-select-footer">
          <el-text type="info" size="small">
            请根据您的身份选择对应的登录入口
          </el-text>
        </div>
      </el-card>
    </div>

    <!-- 角色选择界面（仅店主/管理员进入） -->
    <div v-else-if="showRoleSelect && !showLoginForm" class="role-select-container">
      <el-card class="role-select-card" shadow="hover">
        <!-- 返回按钮 -->
        <div class="back-header">
          <el-button
            type="text"
            :icon="ArrowLeft"
            @click="backToTypeSelect"
            class="back-button"
          >
            返回选择登录类型
          </el-button>
        </div>

        <!-- 角色选择标题 -->
        <div class="role-select-header">
          <img src="@@/assets/images/layouts/logo-text-2.png" alt="系统logo" class="role-select-logo">
          <div class="role-select-title-wrapper">
            <h2 class="role-select-title">
              选择您的身份
            </h2>
            <el-tag type="primary" effect="light" size="large" class="role-select-type-tag">
              店主/管理员登录
            </el-tag>
            <p class="role-select-subtitle">
              请根据您的实际身份选择登录类型
            </p>
          </div>
        </div>

        <!-- 角色选择区域 -->
        <div class="role-select-content">
          <!-- 店主身份选择 -->
          <el-card
            class="role-card role-card-store"
            shadow="always"
            :body-style="{ padding: '30px 25px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }"
            @click="selectRole('store_owner')"
          >
            <div class="role-icon-wrapper">
              <el-icon class="role-icon" :size="60">
                <Shop />
              </el-icon>
            </div>
            <h3 class="role-title">
              店主登录
            </h3>
            <p class="role-desc">
              农资店经营者，拥有店铺管理权限
            </p>
            <div class="role-features">
              <el-tag size="small" type="info" effect="plain" class="role-feature-tag">
                商品管理
              </el-tag>
              <el-tag size="small" type="info" effect="plain" class="role-feature-tag">
                赊销订单
              </el-tag>
              <el-tag size="small" type="info" effect="plain" class="role-feature-tag">
                农户管理
              </el-tag>
              <el-tag size="small" type="info" effect="plain" class="role-feature-tag">
                经营看板
              </el-tag>
            </div>
            <el-button type="primary" plain round class="role-select-button">
              选择店主身份
            </el-button>
          </el-card>

          <!-- 分隔线 -->
          <div class="role-divider">
            <el-divider direction="vertical" class="role-divider-line" />
            <span class="role-divider-text">或</span>
            <el-divider direction="vertical" class="role-divider-line" />
          </div>

          <!-- 管理员身份选择 -->
          <el-card
            class="role-card role-card-admin"
            shadow="always"
            :body-style="{ padding: '30px 25px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }"
            @click="selectRole('admin')"
          >
            <div class="role-icon-wrapper">
              <el-icon class="role-icon" :size="60">
                <Setting />
              </el-icon>
            </div>
            <h3 class="role-title">
              管理员登录
            </h3>
            <p class="role-desc">
              系统管理员，拥有系统管理权限
            </p>
            <div class="role-features">
              <el-tag size="small" type="warning" effect="plain" class="role-feature-tag">
                用户管理
              </el-tag>
              <el-tag size="small" type="warning" effect="plain" class="role-feature-tag">
                权限配置
              </el-tag>
              <el-tag size="small" type="warning" effect="plain" class="role-feature-tag">
                系统监控
              </el-tag>
              <el-tag size="small" type="warning" effect="plain" class="role-feature-tag">
                数据维护
              </el-tag>
            </div>
            <el-button type="warning" plain round class="role-select-button">
              选择管理员身份
            </el-button>
          </el-card>
        </div>

        <!-- 底部提示 -->
        <div class="role-select-footer">
          <el-text type="info" size="small">
            请根据您的实际权限选择对应的身份类型
          </el-text>
        </div>
      </el-card>
    </div>

    <!-- 登录表单界面 -->
    <div v-else-if="showLoginForm" class="login-form-container">
      <el-card class="login-card" shadow="hover">
        <!-- 返回按钮 -->
        <div class="back-header">
          <el-button
            type="text"
            :icon="ArrowLeft"
            @click="backToPreviousStep"
            class="back-button"
          >
            {{ selectedLoginType === 'farmer' ? '返回选择登录类型' : '返回选择身份' }}
          </el-button>
        </div>

        <!-- 登录表单标题 -->
        <div class="login-header">
          <img src="@@/assets/images/layouts/logo-text-2.png" alt="系统logo" class="login-logo">
          <div class="login-title-wrapper">
            <h2 class="login-title">
              登录系统
            </h2>
            <el-tag
              :type="loginRoleTagType"
              effect="light"
              size="large"
              class="login-type-tag"
            >
              {{ loginRoleText }}
            </el-tag>
          </div>
        </div>

        <!-- 登录表单 -->
        <div class="login-form-wrapper">
          <el-form
            ref="loginFormRef"
            :model="loginFormData"
            :rules="loginFormRules"
            label-position="top"
            @keyup.enter="handleLogin"
          >
            <!-- 用户名 -->
            <el-form-item prop="username">
              <template #label>
                <div class="form-label">
                  <el-icon><User /></el-icon>
                  <span>用户名</span>
                </div>
              </template>
              <el-input
                v-model.trim="loginFormData.username"
                :placeholder="usernamePlaceholder"
                type="text"
                size="large"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>

            <!-- 密码 -->
            <el-form-item prop="password">
              <template #label>
                <div class="form-label">
                  <el-icon><Lock /></el-icon>
                  <span>密码</span>
                </div>
              </template>
              <el-input
                v-model.trim="loginFormData.password"
                placeholder="请输入密码"
                type="password"
                size="large"
                :prefix-icon="Lock"
                show-password
                clearable
                @blur="handleBlur"
                @focus="handleFocus"
              />
            </el-form-item>

            <!-- 验证码 -->
            <el-form-item prop="captchaCode">
              <template #label>
                <div class="form-label">
                  <el-icon><Key /></el-icon>
                  <span>验证码</span>
                </div>
              </template>
              <div class="captcha-wrapper">
                <div class="captcha-input-wrapper">
                  <el-input
                    v-model.trim="loginFormData.captchaCode"
                    placeholder="请输入验证码"
                    type="text"
                    size="large"
                    :prefix-icon="Key"
                    maxlength="7"
                    clearable
                    :class="{ 'is-error': captchaError }"
                    @blur="handleBlur"
                    @focus="handleFocus"
                  />
                  <!-- 验证码错误提示 -->
                  <div v-if="captchaError" class="captcha-error-text">
                    {{ captchaErrorMessage }}
                  </div>
                </div>
                <div class="captcha-image" @click="createCode">
                  <el-image
                    :src="codeUrl"
                    fit="cover"
                    class="captcha-img"
                  >
                    <template #error>
                      <div class="captcha-error">
                        <el-icon :size="20">
                          <Picture />
                        </el-icon>
                        <span>加载失败</span>
                      </div>
                    </template>
                    <template #placeholder>
                      <div class="captcha-loading">
                        <el-icon :size="20" class="is-loading">
                          <Loading />
                        </el-icon>
                        <span>加载中...</span>
                      </div>
                    </template>
                  </el-image>
                </div>
              </div>
            </el-form-item>

            <!-- 记住密码（可选） -->
            <el-form-item>
              <div class="remember-password-wrapper">
                <el-checkbox v-model="rememberPassword" label="记住密码" size="large" />
                <div class="register-link" v-if="selectedRole && selectedRole !== 'admin'">
                  <el-link type="success" :underline="false" @click="goToRegister">
                    注册账号
                  </el-link>
                </div>
              </div>
            </el-form-item>

            <!-- 登录按钮 -->
            <el-form-item>
              <el-button
                :loading="loading"
                type="primary"
                size="large"
                @click="handleLogin"
                class="login-button"
              >
                {{ loading ? '登录中...' : '立即登录' }}
              </el-button>
            </el-form-item>

            <!-- 忘记密码链接 -->
            <div class="form-footer">
              <el-link type="primary" :underline="false">
                忘记密码？
              </el-link>
            </div>
          </el-form>
        </div>

        <!-- 底部版权信息 -->
        <div class="login-footer">
          <el-divider />
          <el-text type="info" size="small">
            © 2023 乡镇农资店赊销与回款管理系统 版权所有
          </el-text>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  position: relative;

  .theme-switch-wrapper {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 1000;

    .theme-switch {
      background-color: rgba(255, 255, 255, 0.2);
      border-radius: 20px;
    }
  }
}

// 第一步：登录类型选择样式
.type-select-container {
  width: 100%;
  max-width: 1000px;
  animation: fadeIn 0.5s ease;

  .type-select-card {
    border: none;
    border-radius: 20px;
    background-color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 40px;

    .system-header {
      text-align: center;
      margin-bottom: 50px;

      .system-logo {
        height: 70px;
        margin-bottom: 25px;
      }

      .system-title {
        margin: 0 0 15px 0;
        font-size: 32px;
        font-weight: 600;
        color: #333;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .system-subtitle {
        margin: 0;
        font-size: 16px;
        color: #666;
      }
    }

    .type-select-content {
      display: flex;
      justify-content: center;
      align-items: stretch;
      gap: 60px;
      margin-bottom: 40px;

      .type-card {
        flex: 1;
        max-width: 400px;
        min-width: 300px;
        border-radius: 15px;
        transition: all 0.3s ease;
        border: 2px solid transparent;
        cursor: pointer;

        &:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);

          .type-icon-wrapper {
            transform: scale(1.1);
          }
        }

        &.type-card-farmer:hover {
          border-color: #67c23a;

          .type-icon {
            color: #67c23a;
          }
        }

        &.type-card-admin:hover {
          border-color: #409eff;

          .type-icon {
            color: #409eff;
          }
        }

        .type-icon-wrapper {
          margin-bottom: 25px;
          transition: transform 0.3s ease;
        }

        .type-icon {
          color: #909399;
        }

        .type-title {
          margin: 0 0 15px 0;
          font-size: 22px;
          font-weight: 600;
          color: #333;
        }

        .type-desc {
          margin: 0 0 20px 0;
          color: #666;
          font-size: 14px;
        }

        .type-tag {
          border-radius: 15px;
          padding: 6px 25px;
          font-weight: 500;
          font-size: 14px;
        }
      }

      .divider {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .divider-line {
          height: 100px;
          margin: 5px 0;
        }

        .divider-text {
          padding: 0 15px;
          color: #999;
          font-size: 14px;
          font-weight: 500;
        }
      }

      @media (max-width: 768px) {
        flex-direction: column;
        gap: 30px;

        .divider {
          flex-direction: row;
          width: 100%;

          .divider-line {
            width: 100%;
            height: 1px;
            margin: 0 10px;
          }
        }
      }
    }

    .type-select-footer {
      text-align: center;
      padding: 20px 0 0;
      border-top: 1px solid #eee;

      .el-text {
        color: #999;
        font-size: 12px;
      }
    }

    @media (max-width: 768px) {
      padding: 20px;

      .system-header {
        .system-title {
          font-size: 24px;
        }
        .system-subtitle {
          font-size: 14px;
        }
      }
    }
  }
}

// 第二步：角色选择样式
.role-select-container {
  width: 100%;
  max-width: 1000px;
  animation: fadeIn 0.5s ease;

  .role-select-card {
    border: none;
    border-radius: 20px;
    background-color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 30px;

    .back-header {
      margin-bottom: 20px;

      .back-button {
        color: #666;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 5px;

        &:hover {
          color: #409eff;
        }
      }
    }

    .role-select-header {
      text-align: center;
      margin-bottom: 40px;

      .role-select-logo {
        height: 60px;
        margin-bottom: 20px;
      }

      .role-select-title-wrapper {
        .role-select-title {
          margin: 0 0 15px 0;
          font-size: 28px;
          font-weight: 600;
          color: #333;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .role-select-type-tag {
          margin-bottom: 10px;
          font-size: 16px;
          font-weight: 500;
        }

        .role-select-subtitle {
          margin: 0;
          font-size: 16px;
          color: #666;
        }
      }
    }

    .role-select-content {
      display: flex;
      justify-content: center;
      align-items: stretch;
      gap: 40px;
      margin-bottom: 40px;

      .role-card {
        flex: 1;
        max-width: 400px;
        min-width: 300px;
        border-radius: 15px;
        transition: all 0.3s ease;
        border: 2px solid transparent;
        cursor: pointer;

        &:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
        }

        &.role-card-store:hover {
          border-color: #409eff;

          .role-icon {
            color: #409eff;
          }
        }

        &.role-card-admin:hover {
          border-color: #e6a23c;

          .role-icon {
            color: #e6a23c;
          }
        }

        .role-icon-wrapper {
          margin-bottom: 20px;
          transition: transform 0.3s ease;
        }

        .role-icon {
          color: #909399;
        }

        .role-title {
          margin: 0 0 10px 0;
          font-size: 20px;
          font-weight: 600;
          color: #333;
        }

        .role-desc {
          margin: 0 0 20px 0;
          color: #666;
          font-size: 14px;
          text-align: center;
          min-height: 40px;
        }

        .role-features {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
          margin-bottom: 25px;

          .role-feature-tag {
            border-radius: 12px;
            font-size: 12px;
            padding: 4px 10px;
          }
        }

        .role-select-button {
          width: 100%;
          max-width: 200px;
          border-radius: 20px;
          font-weight: 500;
          font-size: 14px;
          padding: 12px 20px;
          transition: all 0.3s;

          &:hover {
            transform: translateY(-2px);
          }
        }
      }

      .role-divider {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .role-divider-line {
          height: 150px;
          margin: 10px 0;
        }

        .role-divider-text {
          padding: 0 15px;
          color: #999;
          font-size: 14px;
        }
      }

      @media (max-width: 768px) {
        flex-direction: column;
        gap: 30px;

        .role-divider {
          flex-direction: row;
          width: 100%;

          .role-divider-line {
            width: 100%;
            height: 1px;
            margin: 0 10px;
          }
        }
      }
    }

    .role-select-footer {
      text-align: center;
      padding: 20px 0 0;
      border-top: 1px solid #eee;

      .el-text {
        color: #999;
        font-size: 12px;
      }
    }

    @media (max-width: 768px) {
      padding: 20px;

      .role-select-header {
        .role-select-title {
          font-size: 22px;
        }
      }
    }
  }
}

// 第三步：登录表单样式
.login-form-container {
  width: 100%;
  max-width: 500px;
  animation: fadeIn 0.5s ease;

  .login-card {
    border: none;
    border-radius: 20px;
    background-color: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 30px;

    .back-header {
      margin-bottom: 20px;

      .back-button {
        color: #666;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 5px;

        &:hover {
          color: #409eff;
        }
      }
    }

    .login-header {
      text-align: center;
      margin-bottom: 30px;

      .login-logo {
        height: 50px;
        margin-bottom: 15px;
      }

      .login-title-wrapper {
        .login-title {
          margin: 0 0 10px 0;
          font-size: 24px;
          font-weight: 600;
          color: #333;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .login-type-tag {
          font-size: 14px;
          font-weight: 500;
        }
      }
    }

    .login-form-wrapper {
      .el-form-item {
        margin-bottom: 25px;

        .form-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          color: #333;
          font-size: 15px;

          .el-icon {
            color: #909399;
          }
        }

        .el-input {
          :deep(.el-input__wrapper) {
            border-radius: 10px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            transition: all 0.3s;

            &:hover {
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            }

            &.is-focus {
              box-shadow: 0 0 0 1px #409eff inset;
            }
          }
        }

        // 验证码错误样式
        .el-input.is-error {
          :deep(.el-input__wrapper) {
            box-shadow: 0 0 0 1px #f56c6c inset;
          }
        }
      }

      .captcha-wrapper {
        display: flex;
        gap: 15px;
        align-items: flex-start;

        .captcha-input-wrapper {
          flex: 1;
        }

        .captcha-error-text {
          font-size: 12px;
          color: #f56c6c;
          margin-top: 4px;
          padding-left: 4px;
        }

        .captcha-image {
          width: 130px;
          height: 45px;
          border-radius: 10px;
          overflow: hidden;
          cursor: pointer;
          border: 1px solid #dcdfe6;
          transition: all 0.3s;

          &:hover {
            border-color: #409eff;
            transform: scale(1.02);
          }

          .captcha-img {
            width: 100%;
            height: 100%;
          }

          .captcha-error,
          .captcha-loading {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            color: #909399;
            font-size: 12px;
          }
        }

        @media (max-width: 480px) {
          flex-direction: column;
          gap: 10px;

          .captcha-image {
            width: 100%;
            height: 50px;
          }
        }
      }

      .login-button {
        width: 100%;
        height: 50px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 500;
        transition: all 0.3s;
        margin-top: 10px;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(64, 158, 255, 0.3);
        }
      }

      .form-footer {
        text-align: center;
        margin-top: 25px;

        .el-link {
          font-size: 14px;
          transition: color 0.3s;

          &:hover {
            color: #409eff;
          }
        }
      }

      .remember-password-wrapper {
        display: flex;
        justify-content: space-between;
        align-items: right;
        margin-bottom: 25px;
        width: 100%;

        .register-link {
          text-align: right;
          .el-link {
            font-size: 14px;
            color: #409eff;
            transition: color 0.3s;
            margin-right: 30px;
          }
        }
      }
    }

    .login-footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;

      .el-divider {
        margin-bottom: 15px;
      }

      .el-text {
        color: #999;
        font-size: 12px;
      }
    }

    @media (max-width: 768px) {
      padding: 20px;

      .login-header {
        .login-title {
          font-size: 22px;
        }
      }
    }
  }
}

// 动画效果
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 暗黑模式支持
:global(.dark) {
  .login-container {
    background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
  }

  .type-select-card,
  .role-select-card,
  .login-card {
    background-color: rgba(45, 55, 72, 0.95);

    .system-title,
    .role-select-title,
    .login-title,
    .role-title {
      color: #e2e8f0;
      -webkit-text-fill-color: #e2e8f0;
      background: linear-gradient(135deg, #a0aec0 0%, #718096 100%);
      -webkit-background-clip: text;
      background-clip: text;
    }

    .system-subtitle,
    .role-select-subtitle,
    .login-title-wrapper .login-title,
    .role-desc,
    .type-desc,
    .form-label span {
      color: #a0aec0;
    }

    .type-select-footer,
    .role-select-footer,
    .login-footer {
      border-top-color: #4a5568;
    }

    .el-input {
      :deep(.el-input__wrapper) {
        background-color: #2d3748;
        border-color: #4a5568;
      }
    }

    .captcha-image {
      border-color: #4a5568;
    }

    .back-button {
      color: #a0aec0;

      &:hover {
        color: #63b3ed;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .login-container {
    padding: 10px;
  }
}
</style>

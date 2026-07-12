<script lang="ts" setup>
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage } from "element-plus"
import { onMounted, reactive, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getCaptchaApi, registerApi } from "@/pages/login/apis"

const route = useRoute()
const router = useRouter()
const role = route.query.role as string || "farmer" // 从登录页传递的角色

// 角色标题映射
const roleTitleMap: Record<string, string> = {
  farmer: "农户注册",
  store_owner: "店主注册"
}

const registerFormRef = ref<FormInstance>()
const loading = ref(false)
const codeUrl = ref("")
const captchaKey = ref("")

const registerForm = reactive({
  username: "",
  password: "",
  confirmPassword: "",
  realName: "",
  phone: "",
  captchaCode: "",
  storeName: "" // 店主专属字段
})

// 验证规则
const rules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 8, max: 16, message: "长度在 8 到 16 个字符", trigger: "blur" }
  ],
  confirmPassword: [
    { required: true, message: "请再次输入密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error("两次输入密码不一致"))
        } else {
          callback()
        }
      },
      trigger: "blur"
    }
  ],
  realName: [
    { required: true, message: "请输入真实姓名", trigger: "blur" }
  ],
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号", trigger: "blur" }
  ],
  captchaCode: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { min: 4, max: 7, message: "验证码长度不正确", trigger: "blur" }
  ],
  storeName: [
    { 
      required: role === "store_owner", 
      message: "请输入店铺名称", 
      trigger: "blur" 
    }
  ]
}

// 监听角色变化，动态更新验证规则
watch(() => role, () => {
  // 角色变化时重新验证 storeName 字段
  registerFormRef.value?.validateField("storeName")
}, { immediate: true })

async function createCode() {
  try {
    const res = await getCaptchaApi()
    const apiRes = res as { code: number, data: { captchaCode: string, captchaImage: string } }
    if (apiRes.code === 200) {
      captchaKey.value = apiRes.data.captchaCode
      codeUrl.value = apiRes.data.captchaImage
    }
  } catch (error) {
    ElMessage.error("获取验证码失败")
  }
}

async function handleRegister() {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await registerApi({
          username: registerForm.username,
          password: registerForm.password,
          realName: registerForm.realName,
          phone: registerForm.phone,
          captchaKey: captchaKey.value,
          captchaCode: registerForm.captchaCode,
          role,
          storeName: role === "store_owner" ? registerForm.storeName : undefined
        })
        const apiRes = res as { code: number, message: string, data?: any }
        if (apiRes.code === 200) {
          ElMessage.success("注册成功，请登录")
          router.push({ path: "/login", query: { role } })
        } else {
          ElMessage.error(apiRes.message || "注册失败")
          // 注册失败后刷新验证码
          createCode()
          // 清空验证码输入
          registerForm.captchaCode = ""
        }
      } catch (error: any) {
        ElMessage.error(error?.response?.data?.message || error?.message || "注册失败")
        // 注册失败后刷新验证码
        createCode()
        // 清空验证码输入
        registerForm.captchaCode = ""
      } finally {
        loading.value = false
      }
    }
  })
}

const goBack = () => router.back()

onMounted(() => {
  createCode()
})
</script>

<template>
  <div class="register-container">
    <el-card class="register-card" shadow="hover">
      <el-page-header @back="goBack" :content="roleTitleMap[role] || '注册账号'" />
      <el-form ref="registerFormRef" :model="registerForm" :rules="rules" label-width="100px" class="register-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="registerForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="registerForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="registerForm.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <!-- 店主专属字段 -->
        <el-form-item v-if="role === 'store_owner'" label="店铺名称" prop="storeName">
          <el-input v-model="registerForm.storeName" placeholder="请输入店铺名称" />
        </el-form-item>
        <el-form-item label="验证码" prop="captchaCode">
          <div class="captcha-wrapper">
            <el-input v-model="registerForm.captchaCode" placeholder="请输入验证码" style="width: 200px;" />
            <div class="captcha-image" @click="createCode">
              <el-image :src="codeUrl" fit="cover">
                <template #error>
                  <div class="captcha-error">
                    加载失败
                  </div>
                </template>
                <template #placeholder>
                  <div class="captcha-loading">
                    加载中...
                  </div>
                </template>
              </el-image>
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleRegister" :loading="loading" class="register-button">
            立即注册
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}
.register-card {
  width: 100%;
  max-width: 500px;
  border-radius: 20px;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 30px;
}
.register-form {
  margin-top: 30px;
}
.captcha-wrapper {
  display: flex;
  gap: 15px;
  align-items: center;
}
.captcha-image {
  width: 130px;
  height: 45px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid #dcdfe6;
}
.register-button {
  width: 100%;
  height: 50px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 500;
  margin-top: 20px;
}
</style>

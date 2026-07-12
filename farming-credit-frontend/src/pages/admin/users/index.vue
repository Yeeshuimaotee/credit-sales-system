<script lang="ts" setup>
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import { onMounted, reactive, ref } from "vue"
import {
  createUserApi,
  deleteUserApi,
  getUserListApi,
  updateUserApi
} from "@/common/apis/user"

// 查询条件
const searchForm = reactive({
  username: "",
  userType: ""
})

// 表格数据
const userList = ref<any[]>([])
const tableLoading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 新增/编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref("新增用户")
const formRef = ref<FormInstance>()
const submitting = ref(false)
const form = reactive({
  id: 0,
  username: "",
  password: "",
  realName: "",
  phone: "",
  userType: "",
  status: 1
})

// 表单验证规则
const rules: FormRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 8, max: 16, message: "长度在 8 到 16 个字符", trigger: "blur" }
  ],
  realName: [
    { required: true, message: "请输入真实姓名", trigger: "blur" }
  ],
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "手机号格式不正确", trigger: "blur" }
  ],
  userType: [
    { required: true, message: "请选择用户类型", trigger: "change" }
  ]
}

// 获取用户列表数据
async function fetchData() {
  tableLoading.value = true
  try {
    const params = {
      currentPage: pagination.current,
      size: pagination.size,
      username: searchForm.username || undefined,
      userType: searchForm.userType || undefined
    }
    const res = await getUserListApi(params)
    if (res.code === 200) {
      userList.value = res.data.list
      pagination.total = res.data.total
    } else {
      ElMessage.error(res.message || "获取用户列表失败")
    }
  } catch (error) {
    console.error("获取用户列表失败", error)
    ElMessage.error("获取用户列表失败")
  } finally {
    tableLoading.value = false
  }
}

// 新增
function handleAdd() {
  dialogTitle.value = "新增用户"
  form.id = 0
  form.username = ""
  form.password = ""
  form.realName = ""
  form.phone = ""
  form.userType = ""
  form.status = 1
  dialogVisible.value = true
}

// 编辑
function handleEdit(row: any) {
  dialogTitle.value = "编辑用户"
  form.id = row.id
  form.username = row.username
  form.password = "" // 编辑时不显示密码
  form.realName = row.realName
  form.phone = row.phone
  form.userType = row.userType
  form.status = row.status
  dialogVisible.value = true
}

// 提交表单
async function submitForm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        let res
        if (form.id) {
          // 编辑
          res = await updateUserApi(form.id, {
            realName: form.realName,
            phone: form.phone,
            status: form.status as 0 | 1
          })
        } else {
          // 新增
          res = await createUserApi({
            username: form.username,
            password: form.password,
            realName: form.realName,
            phone: form.phone,
            userType: form.userType as "ADMIN" | "STORE_OWNER" | "FARMER"
          })
        }
        const apiRes = res as { code: number, message: string }
        if (apiRes.code === 200) {
          ElMessage.success(form.id ? "编辑成功" : "新增成功")
          dialogVisible.value = false
          fetchData()
        } else {
          ElMessage.error(apiRes.message || "操作失败")
        }
      } catch (error) {
        ElMessage.error("操作失败")
      } finally {
        submitting.value = false
      }
    }
  })
}

// 删除
function handleDelete(row: any) {
  ElMessageBox.confirm(`确认删除用户 "${row.username}" 吗？`, "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      const res = await deleteUserApi(row.id)
      const apiRes = res as { code: number, message: string }
      if (apiRes.code === 200) {
        ElMessage.success("删除成功")
        fetchData()
      } else {
        ElMessage.error(apiRes.message || "删除失败")
      }
    } catch (error) {
      ElMessage.error("删除失败")
    }
  }).catch(() => {})
}

// 初始化加载
onMounted(() => {
  fetchData()
})
</script>

<template>
  <div>
    <!-- 查询区域 -->
    <el-row :gutter="10" class="mb-2">
      <el-col :span="6">
        <el-input v-model="searchForm.username" placeholder="用户名" clearable />
      </el-col>
      <el-col :span="6">
        <el-select v-model="searchForm.userType" placeholder="用户类型" clearable>
          <el-option label="管理员" value="ADMIN" />
          <el-option label="店主" value="STORE_OWNER" />
          <el-option label="农户" value="FARMER" />
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-button type="primary" @click="fetchData">
          查询
        </el-button>
      </el-col>
      <el-col :span="2">
        <el-button type="success" @click="handleAdd">
          新增
        </el-button>
      </el-col>
    </el-row>

    <!-- 用户列表 -->
    <el-table :data="userList" border stripe v-loading="tableLoading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="realName" label="姓名" />
      <el-table-column prop="phone" label="手机号" />
      <el-table-column prop="userType" label="类型" />
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      v-model:current-page="pagination.current"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      @size-change="fetchData"
      @current-change="fetchData"
      layout="total, sizes, prev, pager, next"
      class="mt-2"
    />

    <!-- 新增/编辑用户弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="用户类型" prop="userType">
          <el-select v-model="form.userType" placeholder="请选择" style="width: 100%">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="店主" value="STORE_OWNER" />
            <el-option label="农户" value="FARMER" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">
              启用
            </el-radio>
            <el-radio :label="0">
              禁用
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
.mt-2 {
  margin-top: 16px;
}
</style>

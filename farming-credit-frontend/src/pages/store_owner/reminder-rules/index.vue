<script lang="ts" setup>
import type { FormInstance } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import { reactive, ref, onMounted } from "vue"
import { getReminderRuleListApi, createReminderRuleApi, updateReminderRuleApi, deleteReminderRuleApi } from "@/common/apis/reminder-rules"
import type { ReminderRule } from "@/common/apis/reminder-rules/type"

const ruleList = ref<ReminderRule[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref("新增规则")
const formRef = ref<FormInstance>()
const form = reactive<Partial<ReminderRule>>({
  storeId: 1,
  ruleName: "",
  ruleType: "OVERDUE",
  triggerType: "DAYS_AFTER",
  triggerValue: 3,
  triggerMonths: "",
  messageTemplate: "",
  notificationChannels: "[\"APP\"]",
  isActive: 1
})

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const ruleTypeOptions = [
  { label: "逾期提醒", value: "OVERDUE" },
  { label: "即将到期提醒", value: "UPCOMING" },
  { label: "季节性提醒", value: "SEASONAL" }
]

const triggerTypeOptions = [
  { label: "逾期后几天", value: "DAYS_AFTER" },
  { label: "到期前几天", value: "DAYS_BEFORE" },
  { label: "特定月份", value: "SPECIFIC_MONTH" }
]

const notificationChannelOptions = [
  { label: "APP 推送", value: "APP" },
  { label: "短信", value: "SMS" },
  { label: "微信", value: "WECHAT" }
]

// 表单验证规则
const formRules = {
  ruleName: [
    { required: true, message: "请输入规则名称", trigger: "blur" }
  ],
  ruleType: [
    { required: true, message: "请选择规则类型", trigger: "change" }
  ],
  triggerType: [
    { required: true, message: "请选择触发类型", trigger: "change" }
  ],
  messageTemplate: [
    { required: true, message: "请输入消息模板", trigger: "blur" }
  ]
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getReminderRuleListApi(form.storeId!, pagination.current, pagination.size)
    if (res.code === 200 && res.data) {
      ruleList.value = res.data.records || []
      pagination.total = res.data.total || 0
    }
  } catch (error) {
    ElMessage.error("获取规则列表失败")
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  dialogTitle.value = "新增规则"
  Object.assign(form, {
    storeId: 1,
    ruleName: "",
    ruleType: "OVERDUE",
    triggerType: "DAYS_AFTER",
    triggerValue: 3,
    triggerMonths: "",
    messageTemplate: "",
    notificationChannels: "[\"APP\"]",
    isActive: 1
  })
  dialogVisible.value = true
}

function handleEdit(row: ReminderRule) {
  dialogTitle.value = "编辑规则"
  Object.assign(form, row)
  dialogVisible.value = true
}

async function handleDelete(row: ReminderRule) {
  try {
    await ElMessageBox.confirm("确定要删除该规则吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    })
    const res = await deleteReminderRuleApi(row.id!)
    if (res.code === 200) {
      ElMessage.success("删除成功")
      fetchData()
    }
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error("删除失败")
    }
  }
}

function toggleStatus(row: any) {
  // 调用更新状态API
  ElMessage.success("状态已更新")
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (form.id) {
          res = await updateReminderRuleApi(form as ReminderRule)
        } else {
          res = await createReminderRuleApi(form)
        }
        
        if (res.code === 200) {
          ElMessage.success(form.id ? "更新成功" : "创建成功")
          dialogVisible.value = false
          fetchData()
        }
      } catch (error) {
        ElMessage.error(form.id ? "更新失败" : "创建失败")
      }
    }
  })
}

async function toggleStatus(row: ReminderRule) {
  try {
    row.isActive = row.isActive === 1 ? 0 : 1
    const res = await updateReminderRuleApi(row)
    if (res.code === 200) {
      ElMessage.success("状态更新成功")
    }
  } catch (error) {
    row.isActive = row.isActive === 1 ? 0 : 1
    ElMessage.error("状态更新失败")
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div v-loading="loading">
    <el-button type="primary" @click="handleAdd">
      新建规则
    </el-button>

    <el-table :data="ruleList" border stripe class="mt-2">
      <el-table-column prop="ruleName" label="规则名称" />
      <el-table-column prop="ruleType" label="类型">
        <template #default="{ row }">
          <el-tag :type="row.ruleType === 'OVERDUE' ? 'danger' : row.ruleType === 'UPCOMING' ? 'warning' : 'info'">
            {{ ruleTypeOptions.find(o => o.value === row.ruleType)?.label || row.ruleType }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="triggerType" label="触发类型" />
      <el-table-column prop="triggerValue" label="触发值" />
      <el-table-column prop="isActive" label="状态">
        <template #default="{ row }">
          <el-tag :type="row.isActive === 1 ? 'success' : 'info'">
            {{ row.isActive === 1 ? '启用' : '禁用' }}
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="form.ruleName" />
        </el-form-item>
        <el-form-item label="规则类型" prop="ruleType">
          <el-select v-model="form.ruleType" placeholder="请选择">
            <el-option
              v-for="option in ruleTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="触发类型" prop="triggerType">
          <el-select v-model="form.triggerType" placeholder="请选择">
            <el-option
              v-for="option in triggerTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="触发值" prop="triggerValue" v-if="form.triggerType !== 'SPECIFIC_MONTH'">
          <el-input-number v-model="form.triggerValue" :min="0" />
        </el-form-item>
        <el-form-item label="触发月份" prop="triggerMonths" v-if="form.triggerType === 'SPECIFIC_MONTH'">
          <el-input v-model="form.triggerMonths" placeholder="请输入月份，如：3,4,5" />
        </el-form-item>
        <el-form-item label="消息模板" prop="messageTemplate">
          <el-input v-model="form.messageTemplate" type="textarea" :rows="3" placeholder="支持变量：{farmerName}、{orderNo}等" />
        </el-form-item>
        <el-form-item label="通知渠道" prop="notificationChannels">
          <el-checkbox-group v-model="form.notificationChannels">
            <el-checkbox
              v-for="option in notificationChannelOptions"
              :key="option.value"
              :label="option.value"
            >
              {{ option.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="是否启用" prop="isActive">
          <el-switch v-model="form.isActive" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="submitForm">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

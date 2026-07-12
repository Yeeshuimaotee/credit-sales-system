<script lang="ts" setup>
import { reactive, ref, onMounted } from "vue"
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCreditEvalConfigApi, saveCreditEvalConfigApi, getDefaultCreditEvalConfigApi, type CreditEvaluationWeight } from '@/common/apis/credit-eval-config'

// 信用评估权重配置
const weightConfig = reactive({
  storeId: 0,
  baseScore: 60,
  repaymentRateWeight: 0.3,
  overdueDaysWeight: 2,
  overdueCountWeight: 5,
  orderCountWeight: 5,
  creditAmountWeight: 5
})

const loading = ref(false)

// 保存权重配置
async function saveConfig() {
  try {
    loading.value = true
    const res = await saveCreditEvalConfigApi(weightConfig)
    if (res.code === 200 && res.data) {
      Object.assign(weightConfig, res.data)
      ElMessage.success('权重配置保存成功')
    }
  } catch (error: any) {
    ElMessage.error('保存失败：' + error.message)
  } finally {
    loading.value = false
  }
}

// 重置为默认配置
async function resetConfig() {
  ElMessageBox.confirm('确定要重置为默认配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      loading.value = true
      const res = await getDefaultCreditEvalConfigApi()
      if (res.code === 200 && res.data) {
        Object.assign(weightConfig, res.data)
        await saveCreditEvalConfigApi(weightConfig)
        ElMessage.success('已重置为默认配置')
      }
    } catch (error: any) {
      ElMessage.error('重置失败：' + error.message)
    } finally {
      loading.value = false
    }
  })
}

// 获取当前配置
async function fetchConfig() {
  try {
    loading.value = true
    const res = await getCreditEvalConfigApi()
    if (res.code === 200 && res.data) {
      Object.assign(weightConfig, res.data)
    }
  } catch (error: any) {
    ElMessage.error('获取配置失败：' + error.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchConfig()
})
</script>

<template>
  <div class="credit-eval-config">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>信用评估权重配置</span>
        </div>
      </template>

      <el-form :model="weightConfig" label-width="120px">
        <el-form-item label="基础分数">
          <el-input-number v-model="weightConfig.baseScore" :min="0" :max="100" size="default" />
        </el-form-item>

        <el-form-item label="还款率权重">
          <el-input-number v-model="weightConfig.repaymentRateWeight" :min="0" :max="1" :step="0.01" size="default" />
        </el-form-item>

        <el-form-item label="逾期天数权重（每天）">
          <el-input-number v-model="weightConfig.overdueDaysWeight" :min="0" :max="10" :step="0.1" size="default" />
        </el-form-item>

        <el-form-item label="逾期次数权重（每次）">
          <el-input-number v-model="weightConfig.overdueCountWeight" :min="0" :max="20" :step="0.5" size="default" />
        </el-form-item>

        <el-form-item label="订单数量权重（每个）">
          <el-input-number v-model="weightConfig.orderCountWeight" :min="0" :max="10" :step="0.5" size="default" />
        </el-form-item>

        <el-form-item label="信用额度权重（每1000元）">
          <el-input-number v-model="weightConfig.creditAmountWeight" :min="0" :max="10" :step="0.5" size="default" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
          <el-button @click="resetConfig" :loading="loading">重置默认</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-4">
      <template #header>
        <div class="card-header">
          <span>信用评分等级说明</span>
        </div>
      </template>

      <el-table :data="[
        { score: '90-100', level: '优秀', description: '信用极好，可给予最高信用额度' },
        { score: '80-89', level: '良好', description: '信用良好，可给予较高信用额度' },
        { score: '70-79', level: '一般', description: '信用一般，可给予基础信用额度' },
        { score: '60-69', level: '较差', description: '信用较差，应谨慎给予信用额度' },
        { score: '0-59', level: '差', description: '信用差，不建议给予信用额度' }
      ]" border>
        <el-table-column prop="score" label="分数范围" />
        <el-table-column prop="level" label="等级" />
        <el-table-column prop="description" label="说明" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.credit-eval-config {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mt-4 {
  margin-top: 20px;
}
</style>

<script lang="ts" setup>
import { reactive, ref, onMounted, computed } from "vue"
import { getEvaluationHistoryApi, getLatestEvaluationApi } from "@/common/apis/credit-evaluation"
import type { CreditEvaluation } from "@/common/apis/credit-evaluation/type"
import { ElMessage } from "element-plus"
import { useUserStoreOutside } from "@/pinia/stores/user"

// 获取当前登录用户信息
const userStore = useUserStoreOutside()

// 当前登录农户的 ID（从用户信息中获取）
const currentFarmerId = ref<number>(userStore.userInfo?.farmerId || 1)

const creditHistory = ref<CreditEvaluation[]>([])
const latestEvaluation = ref<CreditEvaluation | null>(null)
const loading = ref(false)

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 信用等级映射
const creditLevelMap: Record<string, { text: string, type: "success" | "warning" | "danger" | "info" | "primary" }> = {
  EXCELLENT: { text: "优秀", type: "success" },
  GOOD: { text: "良好", type: "info" },
  NORMAL: { text: "一般", type: "primary" },
  POOR: { text: "较差", type: "warning" },
  BAD: { text: "差", type: "danger" }
}

// 获取信用评估历史
async function fetchCreditHistory() {
  loading.value = true
  try {
    console.log("获取农户 ID:", currentFarmerId.value, "的信用评估历史")
    const res = await getEvaluationHistoryApi(currentFarmerId.value)
    console.log('信用评估历史响应:', res)
    
    if (res.code === 200) {
      creditHistory.value = res.data || []
      pagination.total = res.data.length
      console.log('信用评估历史数据:', creditHistory.value)
    } else {
      ElMessage.error(res.message || "获取信用评估历史失败")
    }
  } catch (error) {
    console.error("获取信用评估历史失败", error)
    ElMessage.error("获取信用评估历史失败")
  } finally {
    loading.value = false
  }
}

// 获取最新信用评估
async function fetchLatestEvaluation() {
  try {
    const res = await getLatestEvaluationApi(currentFarmerId.value)
    if (res.code === 200 && res.data) {
      latestEvaluation.value = res.data
      console.log('最新信用评估:', latestEvaluation.value)
    }
  } catch (error) {
    console.error("获取最新信用评估失败", error)
  }
}

// 获取等级标签类型
function getLevelTagType(level: string) {
  return creditLevelMap[level]?.type || "info"
}

// 格式化日期
function formatDate(dateStr: string | null) {
  if (!dateStr) return '-'
  return dateStr
}

// 格式化百分比
function formatPercent(value: number | null) {
  if (value === null || value === undefined) return '-'
  return `${value.toFixed(2)}%`
}

// 初始化加载
onMounted(() => {
  fetchLatestEvaluation()
  fetchCreditHistory()
})
</script>

<template>
  <div class="credit-history-page">
    <!-- 最新信用评估卡片 -->
    <el-card v-if="latestEvaluation" class="latest-evaluation-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>最新信用评估</span>
          <el-tag :type="getLevelTagType(latestEvaluation.level || '')" size="large">
            {{ creditLevelMap[latestEvaluation.level || '']?.text || latestEvaluation.level }}
          </el-tag>
        </div>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="评估日期">
          {{ formatDate(latestEvaluation.evaluationDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="信用评分">
          <el-progress 
            :percentage="latestEvaluation.score || 0" 
            :format="(val: number) => `${val}分`"
            :stroke-width="18"
            :status="latestEvaluation.score! >= 80 ? 'success' : latestEvaluation.score! >= 60 ? 'warning' : 'exception'"
          />
        </el-descriptions-item>
        <el-descriptions-item label="还款准时率">
          {{ formatPercent(latestEvaluation.repaymentRate) }}
        </el-descriptions-item>
        <el-descriptions-item label="总订单数">
          {{ latestEvaluation.totalOrderCount || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="总交易金额">
          ¥{{ (latestEvaluation.totalTransactionAmount || 0).toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="年均赊销金额">
          ¥{{ (latestEvaluation.annualCreditAmount || 0).toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="平均逾期天数">
          {{ latestEvaluation.avgOverdueDays || 0 }}天
        </el-descriptions-item>
        <el-descriptions-item label="累计逾期次数">
          {{ latestEvaluation.totalOverdueCount || 0 }}次
        </el-descriptions-item>
        <el-descriptions-item label="建议信用额度">
          ¥{{ (latestEvaluation.recommendedCreditLimit || 0).toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="改进建议" :span="3">
          {{ latestEvaluation.improvementSuggestions || '暂无建议' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 信用评估历史表格 -->
    <el-card class="history-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>信用评估历史记录</span>
        </div>
      </template>
      <div v-loading="loading">
        <el-table :data="creditHistory" border stripe>
          <el-table-column prop="evaluationDate" label="评估日期" width="120" />
          <el-table-column prop="evaluationType" label="评估类型" width="100">
            <template #default="{ row }">
              <el-tag :type="row.evaluationType === 'MANUAL' ? 'primary' : 'info'" size="small">
                {{ row.evaluationType === 'AUTO' ? '自动' : row.evaluationType === 'MANUAL' ? '手动' : '定期' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="信用评分" width="100">
            <template #default="{ row }">
              <el-tag :type="row.score! >= 80 ? 'success' : row.score! >= 60 ? 'warning' : 'danger'" size="small">
                {{ row.score }}分
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="level" label="信用等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getLevelTagType(row.level || '')" size="small">
                {{ creditLevelMap[row.level || '']?.text || row.level }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="repaymentRate" label="还款准时率" width="110">
            <template #default="{ row }">
              {{ formatPercent(row.repaymentRate) }}
            </template>
          </el-table-column>
          <el-table-column prop="avgOverdueDays" label="平均逾期天数" width="110" />
          <el-table-column prop="totalOverdueCount" label="逾期次数" width="80" />
          <el-table-column prop="totalOrderCount" label="订单数" width="80" />
          <el-table-column prop="totalTransactionAmount" label="交易金额" width="120">
            <template #default="{ row }">
              ¥{{ (row.totalTransactionAmount || 0).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="recommendedCreditLimit" label="建议额度" width="120">
            <template #default="{ row }">
              ¥{{ (row.recommendedCreditLimit || 0).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="improvementSuggestions" label="改进建议" min-width="200" show-overflow-tooltip />
        </el-table>

        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          class="mt-4"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.credit-history-page {
  padding: 20px;
}

.latest-evaluation-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.history-card {
  background: #fff;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  width: 120px;
}

:deep(.el-progress__text) {
  font-size: 14px !important;
}
</style>

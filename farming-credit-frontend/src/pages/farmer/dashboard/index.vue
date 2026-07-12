<script lang="ts" setup>
import { computed, onActivated, onBeforeMount, onMounted, onUnmounted, ref } from 'vue'
import { getDebtOverviewApi } from '@/common/apis/farmer-debt'
import type { FarmerDebtDTO } from '@/common/apis/farmer-debt/type'
import { ElMessage } from 'element-plus'
import zhCN from 'element-plus/es/locale/lang/zh-cn'
import { useUserStoreOutside } from '@/pinia/stores/user'

console.log('%c🚜 [farmer-dashboard] setup 开始执行', 'color: #67c23a; font-weight: bold; font-size: 14px;')

// 获取当前登录用户信息
const userStore = useUserStoreOutside()
console.log('  1. userStore 获取完成:', userStore)
console.log('  2. userInfo 当前值:', userStore.userInfo)

// 使用 computed 让 farmerId 跟随用户信息变化
const currentFarmerId = computed(() => {
  const id = userStore.userInfo?.farmerId
  console.log('  [computed] currentFarmerId:', id)
  return id
})

console.log('  3. currentFarmerId computed 已定义')

// 欠款总览数据
const debtOverview = ref<FarmerDebtDTO | null>(null)
const loading = ref(false)

// 最近订单数据
const recentOrders = ref<FarmerDebtDTO.DebtItem[]>([])

// 信用等级映射
const creditLevelMap: Record<string, { text: string, type: 'success' | 'warning' | 'danger' }> = {
  EXCELLENT: { text: '优秀', type: 'success' },
  GOOD: { text: '良好', type: 'success' },
  NORMAL: { text: '一般', type: 'warning' },
  POOR: { text: '较差', type: 'danger' },
  BAD: { text: '差', type: 'danger' }
}

// 订单状态文本映射
const orderStatusMap: Record<string, string> = {
  PENDING: '待审核',
  APPROVED: '已批准',
  REJECTED: '已拒绝',
  CANCELLED: '已取消',
  OVERDUE: '已逾期',
  PAID_OFF: '已还清',
  PARTIAL_PAID: '部分还款',
  PARTIAL: '部分还款'
}

// 订单状态标签类型映射
const orderStatusTypeMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  PENDING: 'info',
  APPROVED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'info',
  OVERDUE: 'danger',
  PAID_OFF: 'success',
  PARTIAL_PAID: 'warning',
  PARTIAL: 'warning'
}

// 获取订单状态文本
function getOrderStatusText(status: string): string {
  return orderStatusMap[status] || status
}

// 获取订单状态标签类型
function getOrderStatusType(status: string): 'success' | 'warning' | 'danger' | 'info' {
  return orderStatusTypeMap[status] || 'info'
}

// 简单直接的方案：获取数据时，如果没有 userInfo，先获取
async function fetchDebtOverview() {
  console.log('%c📥 [farmer-dashboard] fetchDebtOverview 执行', 'color: #409eff; font-weight: bold;')
  console.log('  |-- 当前 userInfo:', userStore.userInfo)
  console.log('  |-- 当前 farmerId:', currentFarmerId.value)

  // 如果没有用户信息，先获取
  if (!userStore.userInfo || !userStore.userInfo.farmerId) {
    console.log('  |-- 用户信息不存在，先获取用户信息...')
    try {
      await userStore.getInfo()
      console.log('  |-- 用户信息获取成功:', userStore.userInfo)
    } catch (e) {
      console.error('  |-- ❌ 获取用户信息失败', e)
      ElMessage.error('获取用户信息失败')
      return
    }
  }

  // 如果还是没有 farmerId，就不继续了
  if (!currentFarmerId.value) {
    console.error('  |-- ❌ 仍然没有 farmerId，无法获取数据')
    return
  }

  console.log('  |-- 开始获取业务数据...')
  loading.value = true
  try {
    console.log('  |-- 请求 farmerId:', currentFarmerId.value)
    const res = await getDebtOverviewApi(currentFarmerId.value)
    console.log('  |-- API 返回:', res)

    if (res.code === 200) {
      debtOverview.value = res.data
      recentOrders.value = res.data.upcomingRepayments || []
      console.log('%c  |-- ✅ 数据设置成功', 'color: #67c23a;')
    } else {
      ElMessage.error(res.message || '获取欠款总览失败')
    }
  } catch (error) {
    console.error('  |-- ❌ 获取欠款总览失败', error)
    ElMessage.error('获取欠款总览失败')
  } finally {
    loading.value = false
  }
}

// 页面激活时重新加载数据
onActivated(() => {
  console.log('%c⚡ [farmer-dashboard] onActivated', 'color: #e6a23c; font-weight: bold;')
  fetchDebtOverview()
})

// 组件挂载前
onBeforeMount(() => {
  console.log('%c📦 [farmer-dashboard] onBeforeMount', 'color: #409eff; font-weight: bold;')
})

// 初始化加载
onMounted(() => {
  console.log('%c✅ [farmer-dashboard] onMounted', 'color: #67c23a; font-weight: bold;')
  fetchDebtOverview()
})

// 组件卸载
onUnmounted(() => {
  console.log('%c🗑️ [farmer-dashboard] onUnmounted', 'color: #f56c6c; font-weight: bold;')
})
</script>

<template>
  <el-config-provider :locale="zhCN">
    <!-- Debug信息：只在控制台看得到，方便定位问题 -->
    <div style="display: none;">
      Debug Info | loading: {{ loading }} | debtOverview: {{ !!debtOverview }} | orders: {{ recentOrders.length }}
    </div>
    <div v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">当前欠款</div>
              <div class="stat-value text-danger">¥{{ debtOverview?.totalDebt?.toFixed(2) || '0.00' }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">信用等级</div>
              <div class="stat-value">
                <el-tag :type="creditLevelMap[debtOverview?.creditLevel || 'GOOD']?.type" size="large">
                  {{ creditLevelMap[debtOverview?.creditLevel || 'GOOD']?.text || '未知' }}
                </el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">逾期订单</div>
              <div class="stat-value text-warning">{{ debtOverview?.overdueOrderCount || 0 }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-card class="mt-4">
        <template #header>最近订单</template>
        <el-table :data="recentOrders" border>
          <el-table-column prop="orderNo" label="订单号" />
          <el-table-column prop="orderDate" label="下单日期" width="120" />
          <el-table-column prop="totalAmount" label="金额" width="100">
            <template #default="{ row }">¥{{ row.totalAmount?.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="dueDate" label="应还日期" width="120" />
          <el-table-column prop="orderStatus" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getOrderStatusType(row.orderStatus)">
                {{ getOrderStatusText(row.orderStatus) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </el-config-provider>
</template>

<style scoped>
.stat-card {
  text-align: center;
  padding: 10px 0;
}
.stat-label {
  font-size: 14px;
  color: #909399;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-top: 8px;
}
.text-danger {
  color: #f56c6c;
}
.text-warning {
  color: #e6a23c;
}
.mt-4 {
  margin-top: 16px;
}
</style>

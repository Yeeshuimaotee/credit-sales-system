<script lang="ts" setup>
import zhCN from "element-plus/es/locale/lang/zh-cn"
import { computed, onActivated, onBeforeMount, onMounted, onUnmounted, reactive, ref } from "vue"
import { getRepaymentsByFarmerIdApi } from "@/common/apis/repayment"
import type { Repayment } from "@/common/apis/repayment/type"
import { ElMessage } from "element-plus"
import { useUserStoreOutside } from "@/pinia/stores/user"

console.log('%c💳 [farmer-repayments] setup 开始执行', 'color: #67c23a; font-weight: bold; font-size: 14px;')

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

const repayments = ref<Repayment[]>([])
const loading = ref(false)

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 还款方式映射
const repaymentTypeMap: Record<string, string> = {
  'CASH': '现金支付',
  'WECHAT': '微信支付',
  'ALIPAY': '支付宝',
  'BANK': '银行卡转账',
  'BANK_TRANSFER': '银行转账',
  'OTHER': '其他'
}

// 获取还款方式中文文本
const getRepaymentTypeText = (type: string) => repaymentTypeMap[type] || type

// 简单直接的方案：获取数据时，如果没有 userInfo，先获取
async function fetchRepayments() {
  console.log('%c📥 [farmer-repayments] fetchRepayments 执行', 'color: #409eff; font-weight: bold;')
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
    const res = await getRepaymentsByFarmerIdApi(currentFarmerId.value, pagination.current, pagination.size)
    console.log('  |-- API 返回:', res)

    if (res.code === 200 && res.data) {
      // MyBatis-Plus Page 对象返回的是 records
      repayments.value = res.data.records || res.data.list || []
      pagination.total = res.data.total || 0
      console.log('%c  |-- ✅ 数据设置成功', 'color: #67c23a;')
    } else {
      ElMessage.error(res.message || "获取还款记录失败")
    }
  } catch (error) {
    console.error('  |-- ❌ 获取还款记录失败', error)
    ElMessage.error("获取还款记录失败")
  } finally {
    loading.value = false
  }
}

// 分页变化时重新加载数据
function handlePageChange(page: number) {
  pagination.current = page
  fetchRepayments()
}

// 页面激活时重新加载数据
onActivated(() => {
  console.log('%c⚡ [farmer-repayments] onActivated', 'color: #e6a23c; font-weight: bold;')
  fetchRepayments()
})

// 组件挂载前
onBeforeMount(() => {
  console.log('%c📦 [farmer-repayments] onBeforeMount', 'color: #409eff; font-weight: bold;')
})

// 初始化加载
onMounted(() => {
  console.log('%c✅ [farmer-repayments] onMounted', 'color: #67c23a; font-weight: bold;')
  fetchRepayments()
})

// 组件卸载
onUnmounted(() => {
  console.log('%c🗑️ [farmer-repayments] onUnmounted', 'color: #f56c6c; font-weight: bold;')
})
</script>

<template>
  <el-config-provider :locale="zhCN">
    <!-- Debug信息：只在控制台看得到，方便定位问题 -->
    <div style="display: none;">
      Debug Info | loading: {{ loading }} | repayments: {{ repayments.length }} | total: {{ pagination.total }}
    </div>
    <div v-loading="loading">
      <el-table :data="repayments" border>
        <el-table-column prop="repaymentNo" label="还款单号" />
        <el-table-column prop="orderNo" label="订单号" width="160" />
        <el-table-column prop="repaymentDate" label="还款日期" width="120" />
        <el-table-column prop="repaymentAmount" label="还款金额" width="100">
          <template #default="{ row }">¥{{ row.repaymentAmount?.toFixed(2) || '0.00' }}</template>
        </el-table-column>
        <el-table-column prop="repaymentType" label="方式" width="80">
          <template #default="{ row }">{{ getRepaymentTypeText(row.repaymentType) }}</template>
        </el-table-column>
        <el-table-column prop="afterDebt" label="剩余欠款" width="100">
          <template #default="{ row }">¥{{ row.afterDebt?.toFixed(2) || '0.00' }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
      </el-table>

      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        class="mt-2"
      />
    </div>
  </el-config-provider>
</template>

<style scoped>
.mt-2 {
  margin-top: 16px;
}
</style>

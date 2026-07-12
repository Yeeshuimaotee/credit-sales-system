<script lang="ts" setup>
import type { FarmerOrderInfo } from "@/common/apis/farmer-order/type"
import { ElMessage } from "element-plus"
import zhCN from "element-plus/es/locale/lang/zh-cn"
import { computed, onActivated, onBeforeMount, onMounted, onUnmounted, reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { getFarmerOrderListApi } from "@/common/apis/farmer-order"
import { useUserStoreOutside } from "@/pinia/stores/user"

console.log('%c📋 [farmer-orders] setup 开始执行', 'color: #67c23a; font-weight: bold; font-size: 14px;')

const router = useRouter()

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

// 查询条件
const statusFilter = ref("")

// 表格数据，使用 FarmerOrderInfo 类型
const orderList = ref<FarmerOrderInfo[]>([])
const tableLoading = ref(false)

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 订单状态映射（英文 -> 中文文本和标签类型）
const orderStatusMap: Record<string, { text: string, type: "primary" | "success" | "warning" | "info" | "danger" }> = {
  PENDING: { text: "待审核", type: "info" },
  APPROVED: { text: "已通过", type: "primary" },
  REJECTED: { text: "已拒绝", type: "danger" },
  PARTIAL_PAID: { text: "部分还款", type: "warning" },
  PAID_OFF: { text: "已还清", type: "success" },
  OVERDUE: { text: "已逾期", type: "danger" },
  CANCELLED: { text: "已取消", type: "info" }
}

// 获取状态对应的标签类型
const getStatusTag = (status: string): "primary" | "success" | "warning" | "info" | "danger" => orderStatusMap[status]?.type || "info"

// 获取状态对应的中文文本
const getStatusText = (status: string) => orderStatusMap[status]?.text || status

// 获取数据
async function fetchData() {
  console.log('%c📥 [farmer-orders] fetchData 执行', 'color: #409eff; font-weight: bold;')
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
  tableLoading.value = true
  try {
    const params = {
      currentPage: pagination.current,
      size: pagination.size,
      status: statusFilter.value || undefined,
      farmerId: currentFarmerId.value  // 添加 farmerId
    }
    console.log('  |-- 请求参数:', params)
    
    const res = await getFarmerOrderListApi(params)
    console.log('  |-- API 返回:', res)
    
    if (res.code === 200) {
      orderList.value = res.data.list
      pagination.total = res.data.total
      console.log('%c  |-- ✅ 数据设置成功', 'color: #67c23a;')
    } else {
      ElMessage.error(res.message || "获取订单列表失败")
    }
  } catch (error) {
    console.error('  |-- ❌ 获取订单列表失败', error)
    ElMessage.error("获取订单列表失败")
  } finally {
    tableLoading.value = false
  }
}

// 查看详情（可扩展为跳转详情页）
function viewDetail(row: FarmerOrderInfo) {
  console.log("订单ID:", row)
  router.push({ name: "OrderDetail", params: { orderId: row.id } })
}

// 页面激活时重新加载数据
onActivated(() => {
  console.log('%c⚡ [farmer-orders] onActivated', 'color: #e6a23c; font-weight: bold;')
  fetchData()
})

// 组件挂载前
onBeforeMount(() => {
  console.log('%c📦 [farmer-orders] onBeforeMount', 'color: #409eff; font-weight: bold;')
})

// 初始化加载
onMounted(() => {
  console.log('%c✅ [farmer-orders] onMounted', 'color: #67c23a; font-weight: bold;')
  fetchData()
})

// 组件卸载
onUnmounted(() => {
  console.log('%c🗑️ [farmer-orders] onUnmounted', 'color: #f56c6c; font-weight: bold;')
})
</script>

<template>
  <el-config-provider :locale="zhCN">
    <!-- Debug信息：只在控制台看得到，方便定位问题 -->
    <div style="display: none;">
      Debug Info | loading: {{ tableLoading }} | orders: {{ orderList.length }} | total: {{ pagination.total }}
    </div>
    <div>
      <el-form :inline="true">
        <el-form-item label="订单状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable>
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已逾期" value="OVERDUE" />
            <el-option label="已还清" value="PAID_OFF" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="orderList" border v-loading="tableLoading">
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="orderDate" label="下单日期" width="120" />
        <el-table-column prop="storeName" label="店铺" width="120" />
        <el-table-column prop="totalAmount" label="总金额" width="100" />
        <el-table-column prop="debtAmount" label="欠款" width="100" />
        <el-table-column prop="dueDate" label="应还日期" width="120" />
        <el-table-column prop="orderStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.orderStatus)">
              {{ getStatusText(row.orderStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        @size-change="fetchData"
        @current-change="fetchData"
        layout="total, sizes, prev, pager, next"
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

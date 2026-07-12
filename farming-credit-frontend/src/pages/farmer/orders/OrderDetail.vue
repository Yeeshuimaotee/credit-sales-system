<script lang="ts" setup>
import type { FarmerOrderDetail, OrderRepaymentRecord } from "@/common/apis/farmer-order/type"
import { ElMessage } from "element-plus"
import zhCN from "element-plus/es/locale/lang/zh-cn"
import { computed, onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getFarmerOrderDetailApi, getOrderRepaymentsApi } from "@/common/apis/farmer-order"

const route = useRoute()
const router = useRouter()
const orderId = Number(route.params.orderId)
const repaymentList = ref<OrderRepaymentRecord[]>([])
const repaymentLoading = ref(false)
const loading = ref(false)
const orderInfo = ref<FarmerOrderDetail>({} as FarmerOrderDetail)

// 订单状态映射（与列表页一致）
const orderStatusMap: Record<string, { text: string, type: "primary" | "success" | "warning" | "info" | "danger" }> = {
  PENDING: { text: "待审核", type: "info" },
  APPROVED: { text: "已通过", type: "primary" },
  REJECTED: { text: "已拒绝", type: "danger" },
  PARTIAL_PAID: { text: "部分还款", type: "warning" },
  PAID_OFF: { text: "已还清", type: "success" },
  OVERDUE: { text: "已逾期", type: "danger" },
  CANCELLED: { text: "已取消", type: "info" }
}

// 还款方式映射
const repaymentTypeMap: Record<string, string> = {
  CASH: "现金",
  BANK_TRANSFER: "银行转账",
  WECHAT: "微信",
  ALIPAY: "支付宝",
  OTHER: "其他"
}

// 规格单位中文映射
const specificationUnitTextMap: Record<string, string> = {
  'g': '克',
  'kg': '千克',
  'ml': '毫升',
  'l': '升',
  'cm': '厘米',
  'm': '米',
  'piece': '片/个',
  'box': '盒',
  'bottle': '瓶',
  'bag': '袋'
}

// 格式化规格：将 "1kg" 转换为 "1 千克"，如果已经包含 "/" 则直接返回
const formatSpecification = (spec: string) => {
  if (!spec) return '-'

  // 如果已经包含 "/"，说明已经是完整格式，直接返回
  if (spec.includes('/')) {
    return spec
  }

  // 尝试匹配数字 + 单位的格式，如 "500g", "1kg", "100ml" 等
  const match = spec.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/)
  if (match) {
    const value = match[1]
    const unit = match[2]
    const unitText = specificationUnitTextMap[unit] || unit
    return `${value}${unitText}`
  }

  // 其他情况直接返回原值
  return spec
}

// 格式化规格显示（包含单位）
const formatSpecWithUnit = (spec: string, unit?: string) => {
  if (!spec) return '-'

  // 如果规格已包含 "/"，直接返回
  if (spec.includes('/')) {
    return spec
  }

  // 格式化规格数值
  const formattedSpec = formatSpecification(spec)

  // 如果有单位，拼接单位
  if (unit && unit !== '-' && unit !== 'null' && unit !== 'undefined' && unit.trim() !== '') {
    return `${formattedSpec}/${unit}`
  }

  return formattedSpec
}

const getRepaymentTypeText = (type: string) => repaymentTypeMap[type] || type
const statusTag = computed(() => orderStatusMap[orderInfo.value.orderStatus]?.type || "info")
const statusText = computed(() => orderStatusMap[orderInfo.value.orderStatus]?.text || orderInfo.value.orderStatus)

// 获取订单详情
async function fetchData() {
  loading.value = true
  repaymentLoading.value = true
  try {
    const [detailRes, repayRes] = await Promise.all([
      getFarmerOrderDetailApi(orderId),
      getOrderRepaymentsApi(orderId)
    ])
    if (detailRes.code === 200) orderInfo.value = detailRes.data
    else ElMessage.error(detailRes.message || "获取订单详情失败")

    if (repayRes.code === 200) repaymentList.value = repayRes.data
    else ElMessage.error(repayRes.message || "获取还款记录失败")
  } catch (error) {
    ElMessage.error("获取数据失败")
  } finally {
    loading.value = false
    repaymentLoading.value = false
  }
}

const goBack = () => router.back()

onMounted(fetchData)
</script>

<template>
  <el-config-provider :locale="zhCN">
    <div class="order-detail-container" v-loading="loading">
      <el-page-header @back="goBack" content="订单详情" />
      <!-- 订单基本信息卡片 -->
      <el-card class="info-card" shadow="hover">
        <template #header>
          <span class="card-title">订单概览</span>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="订单号">
            {{ orderInfo.orderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺">
            {{ orderInfo.storeName }}
          </el-descriptions-item>
          <el-descriptions-item label="下单日期">
            {{ orderInfo.orderDate }}
          </el-descriptions-item>
          <el-descriptions-item label="应还日期">
            {{ orderInfo.dueDate }}
          </el-descriptions-item>
          <el-descriptions-item label="总金额">
            ￥{{ orderInfo.totalAmount }}
          </el-descriptions-item>
          <el-descriptions-item label="欠款金额">
            ￥{{ orderInfo.debtAmount }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusTag">
              {{ statusText }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="3">
            {{ orderInfo.remark || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>
      <!-- 商品明细表 -->
      <el-card class="items-card" shadow="hover">
        <template #header>
          <span class="card-title">商品明细</span>
        </template>
        <el-table :data="orderInfo.items || []" border stripe>
          <el-table-column prop="productName" label="商品名称" />
          <el-table-column label="规格">
            <template #default="{ row }">
              {{ formatSpecWithUnit(row.specification, row.unit || row.specificationUnit) }}
            </template>
          </el-table-column>
          <el-table-column prop="price" label="单价" width="100">
            <template #default="{ row }">
              ￥{{ row.price }}
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="amount" label="小计" width="100">
            <template #default="{ row }">
              ￥{{ row.amount }}
            </template>
          </el-table-column>
        </el-table>
      </el-card>
      <!-- 还款记录卡片 -->
      <el-card class="repayment-card" shadow="hover">
        <template #header>
          <span class="card-title">还款记录</span>
        </template>
        <el-table :data="repaymentList" border stripe v-loading="repaymentLoading">
          <el-table-column prop="repaymentNo" label="还款单号" />
          <el-table-column prop="repaymentDate" label="还款日期" width="120" />
          <el-table-column prop="repaymentAmount" label="金额" width="100">
            <template #default="{ row }">
              ￥{{ row.repaymentAmount }}
            </template>
          </el-table-column>
          <el-table-column prop="repaymentType" label="方式" width="100">
            <template #default="{ row }">
              {{ getRepaymentTypeText(row.repaymentType) }}
            </template>
          </el-table-column>
          <el-table-column prop="beforeDebt" label="还款前欠款" width="120">
            <template #default="{ row }">
              ￥{{ row.beforeDebt || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="afterDebt" label="还款后欠款" width="120">
            <template #default="{ row }">
              ￥{{ row.afterDebt || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        </el-table>
        <div v-if="repaymentList.length === 0 && !repaymentLoading" class="empty-tip">
          暂无还款记录
        </div>
      </el-card>
    </div>
  </el-config-provider>
</template>

<style scoped>
.order-detail-container {
  padding: 20px;
}
.info-card,
.items-card {
  margin-top: 20px;
}
.card-title {
  font-weight: bold;
  font-size: 16px;
}
.empty-tip {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>

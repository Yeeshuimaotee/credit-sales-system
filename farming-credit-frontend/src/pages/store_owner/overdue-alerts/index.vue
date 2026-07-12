<script lang="ts" setup>
import { reactive, ref, onMounted } from "vue"
import { getOverdueOrdersApi, sendOverdueReminderApi } from "@/common/apis/overdue-alerts"
import { ElMessage, ElMessageBox } from "element-plus"

interface OverdueOrder {
  id: number
  orderNo: string
  farmerId: number
  farmerName: string
  farmerPhone: string
  debtAmount: number
  dueDate: string
  overdueDays: number
  orderStatus: string
  totalAmount: number
  paidAmount: number
  hasSentToday?: boolean // 今天是否已发送提醒
  reminderStatus?: 'NOT_SENT' | 'SENT' | 'READ' // 提醒状态
}

const loading = ref(false)
const overdueList = ref<OverdueOrder[]>([])
const sendingIds = ref<number[]>([]) // 正在发送中的订单 ID

// 筛选条件
const filterForm = reactive({
  minOverdueDays: undefined as number | undefined
})

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 统计数据
const stats = ref({
  totalOverdue: 0,
  totalDebt: 0,
  severeOverdue: 0, // 逾期 7 天以上
  mildOverdue: 0    // 逾期 7 天以内
})

// 获取逾期订单列表
async function fetchOverdueOrders() {
  loading.value = true
  try {
    const res = await getOverdueOrdersApi({
      minOverdueDays: filterForm.minOverdueDays
    })

    if (res.code === 200 && res.data) {
      // 处理数据，直接使用后端返回的提醒状态
      overdueList.value = res.data.map((order: OverdueOrder) => {
        return {
          ...order,
          hasSentToday: order.reminderStatus === 'SENT' || order.reminderStatus === 'READ'
        }
      })
      pagination.total = res.data.length

      // 计算统计数据
      calculateStats(res.data)
    }
  } catch (error) {
    console.error('获取逾期订单失败', error)
    ElMessage.error('获取逾期订单失败')
  } finally {
    loading.value = false
  }
}

// 计算统计数据
function calculateStats(orders: OverdueOrder[]) {
  stats.value.totalOverdue = orders.length
  stats.value.totalDebt = orders.reduce((sum, order) => sum + (order.debtAmount || 0), 0)
  stats.value.severeOverdue = orders.filter(o => (o.overdueDays || 0) >= 7).length
  stats.value.mildOverdue = orders.filter(o => (o.overdueDays || 0) < 7).length
}

// 发送提醒对话框相关
const reminderDialogVisible = ref(false)
const currentReminderOrder = ref<OverdueOrder | null>(null)
const sendingReminder = ref(false)

// 批量发送提醒对话框相关
const batchDialogVisible = ref(false)
const batchSending = ref(false)

// 打开提醒对话框
function openReminderDialog(row: OverdueOrder) {
  currentReminderOrder.value = row
  reminderDialogVisible.value = true
}

// 发送提醒
async function sendReminder(row: OverdueOrder) {
  openReminderDialog(row)
}

// 提交发送提醒
async function submitSendReminder() {
  if (!currentReminderOrder.value) return

  const orderId = currentReminderOrder.value.id
  sendingReminder.value = true
  sendingIds.value.push(orderId)

  try {
    const res = await sendOverdueReminderApi({
      orderId: currentReminderOrder.value.id,
      farmerId: currentReminderOrder.value.farmerId,
      storeId: 1 // TODO: 从用户信息中获取
    })

    if (res.code === 200) {
      ElMessage.success("逾期提醒已发送")
      reminderDialogVisible.value = false
      // 刷新列表，后端会返回最新的提醒状态
      fetchOverdueOrders()
    } else {
      ElMessage.error(res.msg || "发送失败")
    }
  } catch (error: any) {
    ElMessage.error(error.message || "发送失败")
  } finally {
    sendingReminder.value = false
    sendingIds.value = sendingIds.value.filter(id => id !== orderId)
    currentReminderOrder.value = null
  }
}

// 打开批量发送对话框
function openBatchDialog() {
  batchDialogVisible.value = true
}

// 批量发送提醒
async function batchSendReminder() {
  if (overdueList.value.length === 0) {
    ElMessage.warning("没有需要发送提醒的逾期订单")
    return
  }

  openBatchDialog()
}

// 提交批量发送
async function submitBatchSend() {
  batchSending.value = true

  let successCount = 0
  let failCount = 0

  try {
    for (const order of overdueList.value) {
      try {
        await sendOverdueReminderApi({
          orderId: order.id,
          farmerId: order.farmerId,
          storeId: 1
        })
        successCount++
      } catch (error) {
        failCount++
      }
    }

    ElMessage.success(`发送完成！成功：${successCount}，失败：${failCount}`)
    batchDialogVisible.value = false
    // 刷新列表，后端会返回最新的提醒状态
    fetchOverdueOrders()
  } catch (error: any) {
    ElMessage.error(error.message || "批量发送失败")
  } finally {
    batchSending.value = false
  }
}

// 筛选
function handleFilter() {
  pagination.current = 1
  fetchOverdueOrders()
}

// 重置筛选
function resetFilter() {
  filterForm.minOverdueDays = undefined
  pagination.current = 1
  fetchOverdueOrders()
}

// 格式化金额
function formatMoney(value: number) {
  return `¥${value.toFixed(2)}`
}

// 获取逾期严重程度标签
function getOverdueLevel(overdueDays: number) {
  if (overdueDays >= 30) {
    return { type: 'danger', text: '严重逾期' }
  } else if (overdueDays >= 7) {
    return { type: 'warning', text: '中度逾期' }
  } else {
    return { type: 'info', text: '轻度逾期' }
  }
}

// 获取提醒状态类型
function getReminderStatusType(status?: string) {
  if (!status || status === 'NOT_SENT') return 'info'
  if (status === 'SENT') return 'warning'
  if (status === 'READ') return 'success'
  return 'info'
}

// 获取提醒状态文本
function getReminderStatusText(status?: string) {
  if (!status || status === 'NOT_SENT') return '未提醒'
  if (status === 'SENT') return '已发出提醒'
  if (status === 'READ') return '已接收'
  return '未知'
}

onMounted(() => {
  fetchOverdueOrders()
})
</script>

<template>
  <div v-loading="loading">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #f56c6c;">
              <el-icon :size="30"><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #f56c6c;">{{ stats.totalOverdue }}</div>
              <div class="stat-label">逾期订单总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #e6a23c;">
              <el-icon :size="30"><Money /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #e6a23c;">{{ formatMoney(stats.totalDebt) }}</div>
              <div class="stat-label">逾期欠款总额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #f56c6c;">
              <el-icon :size="30"><CircleClose /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #f56c6c;">{{ stats.severeOverdue }}</div>
              <div class="stat-label">严重逾期 (≥7 天)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #909399;">
              <el-icon :size="30"><InfoFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #909399;">{{ stats.mildOverdue }}</div>
              <div class="stat-label">轻度逾期 (<7 天)</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选条件 -->
    <el-card class="filter-card mb-4">
      <el-form :inline="true" :model="filterForm" label-width="80px">
        <el-form-item label="最小逾期天数">
          <el-input-number
            v-model="filterForm.minOverdueDays"
            :min="0"
            :max="365"
            placeholder="全部"
            style="width: 150px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="warning" @click="batchSendReminder" :disabled="overdueList.length === 0">
            批量发送提醒
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 逾期订单列表 -->
    <el-card>
      <el-table :data="overdueList" border stripe v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" min-width="150" />
        <el-table-column prop="farmerName" label="农户姓名" min-width="100" />
        <el-table-column prop="farmerPhone" label="联系电话" min-width="120" />
        <el-table-column label="欠款金额" min-width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">
              {{ formatMoney(row.debtAmount) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="应还日期" min-width="100" />
        <el-table-column prop="overdueDays" label="逾期天数" min-width="90">
          <template #default="{ row }">
            <el-tag :type="getOverdueLevel(row.overdueDays).type">
              {{ getOverdueLevel(row.overdueDays).text }} ({{ row.overdueDays }}天)
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderStatus" label="订单状态" min-width="90">
          <template #default="{ row }">
            <el-tag :type="row.orderStatus === 'OVERDUE' ? 'danger' : 'warning'">
              {{ row.orderStatus === 'OVERDUE' ? '已逾期' : '部分还款' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reminderStatus" label="提醒状态" min-width="100">
          <template #default="{ row }">
            <el-tag :type="getReminderStatusType(row.reminderStatus)">
              {{ getReminderStatusText(row.reminderStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.hasSentToday"
              size="small"
              type="success"
              disabled
            >
              已发送
            </el-button>
            <el-button
              v-else
              size="small"
              type="warning"
              @click="sendReminder(row)"
              :loading="sendingIds.includes(row.id)"
            >
              发送提醒
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="mt-4"
      />
    </el-card>

    <!-- 发送提醒对话框 -->
    <el-dialog
      v-model="reminderDialogVisible"
      title="发送逾期提醒"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form v-if="currentReminderOrder" label-width="120px">
        <el-form-item label="农户姓名">
          <el-input :value="currentReminderOrder.farmerName" disabled />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input :value="currentReminderOrder.orderNo" disabled />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input :value="currentReminderOrder.farmerPhone" disabled />
        </el-form-item>
        <el-form-item label="欠款金额">
          <el-input :value="formatMoney(currentReminderOrder.debtAmount)" disabled>
            <template #prefix>
              <span style="color: #f56c6c; font-weight: bold;">¥</span>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="逾期天数">
          <el-tag :type="getOverdueLevel(currentReminderOrder.overdueDays).type" size="large">
            {{ getOverdueLevel(currentReminderOrder.overdueDays).text }} ({{ currentReminderOrder.overdueDays }}天)
          </el-tag>
        </el-form-item>
        <el-form-item label="应还日期">
          <el-input :value="currentReminderOrder.dueDate" disabled />
        </el-form-item>
        <el-alert
          title="确认发送逾期提醒？"
          type="warning"
          :closable="false"
          show-icon
          style="margin-top: 16px;"
        />
      </el-form>
      <template #footer>
        <el-button @click="reminderDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitSendReminder"
          :loading="sendingReminder"
        >
          确认发送
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量发送提醒对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批量发送逾期提醒"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px">
        <el-form-item label="逾期订单数">
          <el-input :value="overdueList.length" disabled />
        </el-form-item>
        <el-form-item label="农户列表">
          <div style="max-height: 200px; overflow-y: auto; border: 1px solid #dcdfe6; border-radius: 4px; padding: 10px;">
            <div v-for="(order, index) in overdueList" :key="order.id" style="margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>{{ index + 1 }}. {{ order.farmerName }} ({{ order.orderNo }})</span>
              <el-tag :type="getOverdueLevel(order.overdueDays).type" size="small">
                {{ order.overdueDays }}天
              </el-tag>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="欠款总额">
          <el-input :value="formatMoney(overdueList.reduce((sum, order) => sum + (order.debtAmount || 0), 0))" disabled>
            <template #prefix>
              <span style="color: #f56c6c; font-weight: bold;">¥</span>
            </template>
          </el-input>
        </el-form-item>
        <el-alert
          :title="`确认向 ${overdueList.length} 位农户发送逾期提醒？`"
          type="warning"
          :closable="false"
          show-icon
          style="margin-top: 16px;"
        />
      </el-form>
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitBatchSend"
          :loading="batchSending"
        >
          确认批量发送
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

.filter-card {
  background: #f5f7fa;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>

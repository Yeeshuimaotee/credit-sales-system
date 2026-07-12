<script lang="ts" setup>
import { reactive, ref, onMounted } from "vue"
import { getFarmerMessagesApi, markMessageAsReadApi, batchMarkMessagesAsReadApi } from "@/common/apis/farmer-messages"
import { ElMessage } from "element-plus"

interface Message {
  id: number
  reminderType: string
  messageContent: string
  reminderDate: string
  sendStatus: string
  readTime: string | null
  createTime: string
  remark?: string
}

const loading = ref(false)
const messageList = ref<Message[]>([])

const filterForm = reactive({
  isRead: undefined as number | undefined
})

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 统计数据
const stats = ref({
  total: 0,
  unread: 0,
  read: 0
})

// 获取消息列表
async function fetchMessages() {
  loading.value = true
  try {
    const res = await getFarmerMessagesApi({
      current: pagination.current,
      size: pagination.size,
      isRead: filterForm.isRead
    })

    if (res.code === 200 && res.data) {
      const data = res.data
      messageList.value = data.records || data.list || []
      pagination.total = data.total || 0

      // 计算统计数据
      calculateStats()
    }
  } catch (error) {
    console.error('获取消息失败', error)
    ElMessage.error('获取消息失败')
  } finally {
    loading.value = false
  }
}

// 计算统计数据
function calculateStats() {
  stats.value.total = pagination.total
  stats.value.unread = messageList.value.filter(m => m.sendStatus === 'UNREAD' || !m.readTime).length
  stats.value.read = messageList.value.filter(m => m.readTime).length
}

// 标记单个消息为已读
async function markAsRead(row: Message) {
  if (row.readTime) {
    ElMessage.info('该消息已读')
    return
  }

  try {
    const res = await markMessageAsReadApi(row.id)
    if (res.code === 200) {
      // 直接更新本地数据，不刷新整个列表
      row.readTime = new Date().toISOString()
      row.sendStatus = 'READ'
      ElMessage.success('标记成功')
      // 更新统计数据
      calculateStats()
    } else {
      ElMessage.error(res.msg || '标记失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '标记失败')
  }
}

// 批量标记已读
async function batchMarkAsRead() {
  const unreadMessages = messageList.value.filter(m => !m.readTime)
  if (unreadMessages.length === 0) {
    ElMessage.info('没有未读消息')
    return
  }

  const messageIds = unreadMessages.map(m => m.id)

  try {
    const res = await batchMarkMessagesAsReadApi(messageIds)
    if (res.code === 200) {
      ElMessage.success(`已标记 ${messageIds.length} 条消息为已读`)
      fetchMessages()
    } else {
      ElMessage.error(res.msg || '操作失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

// 筛选
function handleFilter() {
  pagination.current = 1
  fetchMessages()
}

// 重置筛选
function resetFilter() {
  filterForm.isRead = undefined
  pagination.current = 1
  fetchMessages()
}

// 格式化时间
function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取消息类型标签
function getMessageType(type: string) {
  const typeMap: Record<string, { text: string; type: string }> = {
    'OVERDUE': { text: '逾期提醒', type: 'danger' },
    'REPAYMENT': { text: '还款提醒', type: 'warning' },
    'SEASONAL': { text: '季节性提醒', type: 'info' },
    'CREDIT': { text: '信用评估', type: 'success' },
    'UPCOMING': { text: '到期提醒', type: 'warning' }
  }
  return typeMap[type] || { text: type, type: 'info' }
}

// 获取发送状态标签
function getSendStatus(status: string) {
  const statusMap: Record<string, { text: string; type: string }> = {
    'PENDING': { text: '待发送', type: 'warning' },
    'SENT': { text: '已接收', type: 'success' },  // 店主已发送，农户已接收
    'FAILED': { text: '发送失败', type: 'danger' },
    'READ': { text: '已读', type: 'info' }  // 农户已标记为已读
  }
  return statusMap[status] || { text: status, type: 'info' }
}

onMounted(() => {
  fetchMessages()
})
</script>

<template>
  <div v-loading="loading">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #409eff;">
              <el-icon :size="30"><Message /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #409eff;">{{ stats.total }}</div>
              <div class="stat-label">消息总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #f56c6c;">
              <el-icon :size="30"><Bell /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #f56c6c;">{{ stats.unread }}</div>
              <div class="stat-label">未读消息</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background: #67c23a;">
              <el-icon :size="30"><Select /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" style="color: #67c23a;">{{ stats.read }}</div>
              <div class="stat-label">已读消息</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选条件 -->
    <el-card class="filter-card mb-4">
      <el-form :inline="true" :model="filterForm" label-width="60px">
        <el-form-item label="状态">
          <el-select v-model="filterForm.isRead" placeholder="全部" clearable style="width: 120px;">
            <el-option label="未读" :value="0" />
            <el-option label="已读" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="batchMarkAsRead" :disabled="stats.unread === 0">
            批量标记已读
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 消息列表 -->
    <el-card>
      <el-table :data="messageList" border stripe v-loading="loading">
        <el-table-column prop="reminderType" label="消息类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getMessageType(row.reminderType).type">
              {{ getMessageType(row.reminderType).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="messageContent" label="消息内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="reminderDate" label="提醒日期" width="160">
          <template #default="{ row }">
            {{ formatTime(row.reminderDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="sendStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getSendStatus(row.sendStatus).type" size="small">
              {{ getSendStatus(row.sendStatus).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="readTime" label="阅读时间" width="160">
          <template #default="{ row }">
            {{ row.readTime ? formatTime(row.readTime) : '未读' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="!row.readTime"
              size="small"
              type="primary"
              @click="markAsRead(row)"
            >
              标记已读
            </el-button>
            <span v-else style="color: #909399; font-size: 12px;">已读</span>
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

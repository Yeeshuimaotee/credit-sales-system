<script lang="ts" setup>
import { reactive, ref, onMounted, computed } from 'vue'
import dayjs from 'dayjs'
import { getRepaymentListApi, createRepaymentApi } from '@/common/apis/store-repayment'
import { getCreditOrderListApi } from '@/common/apis/store-credit-order'
import { ElMessage } from 'element-plus'
import zhCN from 'element-plus/es/locale/lang/zh-cn'

const searchForm = reactive({
  farmerName: '',
  farmerId: undefined as number | undefined,
  startDate: '',
  endDate: ''
})

const repaymentList = ref<any[]>([])
const loading = ref(false)
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 订单选项（用于选择要还款的订单）
const orderOptions = ref<any[]>([])
const orderDialogVisible = ref(false)
const selectedOrder = ref<any>(null)

// 还款登记对话框
const dialogVisible = ref(false)
const repaymentForm = reactive({
  orderId: undefined as number | undefined,
  orderNo: '' as string,
  farmerId: undefined as number | undefined,
  farmerName: '' as string,
  totalAmount: 0,
  paidAmount: 0,
  debtAmount: 0,
  repaymentAmount: 0,
  repaymentDate: dayjs().format('YYYY-MM-DD'),
  repaymentType: 'CASH',
  remark: ''
})

// 订单状态映射
const orderStatusMap: Record<string, { text: string, type: 'primary' | 'success' | 'warning' | 'info' | 'danger' }> = {
  PENDING: { text: '待审核', type: 'info' },
  APPROVED: { text: '已通过', type: 'primary' },
  REJECTED: { text: '已拒绝', type: 'danger' },
  PARTIAL_PAID: { text: '部分还款', type: 'warning' },
  PAID_OFF: { text: '已还清', type: 'success' },
  OVERDUE: { text: '已逾期', type: 'danger' },
  CANCELLED: { text: '已取消', type: 'info' }
}

// 还款方式映射
const repaymentTypeMap: Record<string, string> = {
  'CASH': '现金支付',
  'WECHAT': '微信支付',
  'ALIPAY': '支付宝',
  'BANK': '银行卡转账',
  'BANK_TRANSFER': '银行转账',
  'OTHER': '其他'
}

const getStatusTag = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' =>
  orderStatusMap[status]?.type || 'info'

const getStatusText = (status: string) => orderStatusMap[status]?.text || status

// 获取还款方式中文文本
const getRepaymentTypeText = (type: string) => repaymentTypeMap[type] || type

// 限制还款日期不能早于订单创建日期
function disabledRepaymentDate(date: Date) {
  if (!selectedOrder.value?.orderDate) return false
  return date < dayjs(selectedOrder.value.orderDate).toDate()
}

// 获取可还款的订单列表
async function loadOrderOptions() {
  try {
    // 分别查询不同状态的订单
    const statuses = ['APPROVED', 'PARTIAL_PAID', 'OVERDUE']
    const promises = statuses.map(status =>
      getCreditOrderListApi({
        currentPage: 1,
        size: 100,
        status: status
      })
    )

    const results = await Promise.all(promises)
    orderOptions.value = []

    results.forEach(res => {
      if (res.code === 200 && res.data && res.data.list) {
        orderOptions.value = orderOptions.value.concat(res.data.list)
      }
    })

    console.log('可还款订单列表:', orderOptions.value)
  } catch (error) {
    console.error('加载订单列表失败', error)
  }
}

// 打开选择订单对话框
function handleSelectOrder() {
  loadOrderOptions()
  orderDialogVisible.value = true
}

// 选择订单
function selectOrder(row: any) {
  selectedOrder.value = row
  repaymentForm.orderId = row.id
  repaymentForm.orderNo = row.orderNo
  repaymentForm.farmerId = row.farmerId
  repaymentForm.farmerName = row.farmerName
  repaymentForm.totalAmount = row.totalAmount
  repaymentForm.paidAmount = row.totalAmount - row.debtAmount
  repaymentForm.debtAmount = row.debtAmount
  repaymentForm.repaymentAmount = row.debtAmount // 默认填充欠款金额
  repaymentForm.repaymentDate = dayjs().format('YYYY-MM-DD')
  repaymentForm.repaymentType = 'CASH'
  repaymentForm.remark = ''
  orderDialogVisible.value = false
  dialogVisible.value = true
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getRepaymentListApi({
      page: pagination.current,
      size: pagination.size,
      farmerId: searchForm.farmerId,
      startDate: searchForm.startDate,
      endDate: searchForm.endDate
    })
    if (res.code === 200 && res.data) {
      // MyBatis-Plus Page 对象返回的是 records 而不是 list
      repaymentList.value = res.data.records || res.data.list || []
      pagination.total = res.data.total || 0
      console.log('还款记录数据:', repaymentList.value)
    }
  } catch (error) {
    console.error('获取还款记录失败', error)
    ElMessage.error('获取还款记录失败')
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  handleSelectOrder()
}

async function handleSubmit() {
  if (!repaymentForm.orderId) {
    ElMessage.error('请选择订单')
    return
  }

  if (repaymentForm.repaymentAmount <= 0) {
    ElMessage.error('还款金额必须大于 0')
    return
  }

  if (repaymentForm.repaymentAmount > repaymentForm.debtAmount) {
    ElMessage.error('还款金额不能大于欠款金额')
    return
  }

  try {
    const res = await createRepaymentApi({
      orderId: repaymentForm.orderId,
      farmerId: repaymentForm.farmerId!,
      repaymentAmount: repaymentForm.repaymentAmount,
      repaymentDate: repaymentForm.repaymentDate,
      repaymentType: repaymentForm.repaymentType,
      remark: repaymentForm.remark
    })
    if (res.code === 200) {
      ElMessage.success('还款登记成功')
      dialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(res.message || '还款登记失败')
    }
  } catch (error: any) {
    ElMessage.error('还款登记失败：' + error.message)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <el-config-provider :locale="zhCN">
    <div v-loading="loading">
      <!-- 查询区域 -->
      <el-row :gutter="10" class="mb-2">
        <el-col :span="6">
          <el-input v-model="searchForm.farmerName" placeholder="农户姓名" clearable />
        </el-col>
        <el-col :span="6">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-col>
        <el-col :span="6">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-col>
        <el-col :span="2">
          <el-button type="primary" @click="fetchData">
            查询
          </el-button>
        </el-col>
        <el-col :span="2">
          <el-button type="success" @click="handleAdd">
            登记回款
          </el-button>
        </el-col>
      </el-row>

      <!-- 还款记录列表 -->
      <el-table :data="repaymentList" border stripe>
        <el-table-column prop="repaymentNo" label="还款单号" />
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="farmerName" label="农户" />
        <el-table-column prop="repaymentDate" label="还款日期" />
        <el-table-column prop="repaymentAmount" label="还款金额">
          <template #default="{ row }">
            ¥{{ row.repaymentAmount?.toFixed(2) || '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="repaymentType" label="还款方式">
          <template #default="{ row }">
            {{ getRepaymentTypeText(row.repaymentType) }}
          </template>
        </el-table-column>
        <el-table-column prop="afterDebt" label="剩余欠款">
          <template #default="{ row }">
            ¥{{ row.afterDebt?.toFixed(2) || '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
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

      <!-- 选择订单对话框 -->
      <el-dialog v-model="orderDialogVisible" title="选择订单" width="900px">
        <el-table :data="orderOptions" border>
          <el-table-column prop="orderNo" label="订单号" />
          <el-table-column prop="farmerName" label="农户" />
          <el-table-column prop="orderDate" label="下单日期" />
          <el-table-column prop="totalAmount" label="总金额" />
          <el-table-column prop="debtAmount" label="欠款金额" />
          <el-table-column prop="orderStatus" label="状态">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.orderStatus)">
                {{ getStatusText(row.orderStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button size="small" type="primary" @click="selectOrder(row)">
                选择
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <template #footer>
          <el-button @click="orderDialogVisible = false">取消</el-button>
        </template>
      </el-dialog>

      <!-- 还款登记对话框 -->
      <el-dialog v-model="dialogVisible" title="还款登记" width="600px">
        <el-form :model="repaymentForm" label-width="100px">
          <el-form-item label="订单号">
            <el-input :value="repaymentForm.orderNo" disabled />
          </el-form-item>
          <el-form-item label="农户">
            <el-input :value="repaymentForm.farmerName" disabled />
          </el-form-item>
          <el-form-item label="订单总金额">
            <el-input :value="`¥${repaymentForm.totalAmount?.toFixed(2)}`" disabled />
          </el-form-item>
          <el-form-item label="已还金额">
            <el-input :value="`¥${repaymentForm.paidAmount?.toFixed(2)}`" disabled />
          </el-form-item>
          <el-form-item label="待还金额">
            <el-input :value="`¥${repaymentForm.debtAmount?.toFixed(2)}`" disabled />
            <el-alert
              v-if="repaymentForm.debtAmount > 0"
              :title="`还需还款：¥${repaymentForm.debtAmount?.toFixed(2)}`"
              type="warning"
              :closable="false"
              style="margin-top: 10px;"
            />
          </el-form-item>
          <el-form-item label="本次还款">
            <el-input-number
              v-model="repaymentForm.repaymentAmount"
              :min="0"
              :max="repaymentForm.debtAmount"
              :precision="2"
              :step="0.01"
              style="width: 100%"
              placeholder="请输入本次还款金额"
            />
            <el-alert
              v-if="repaymentForm.repaymentAmount > 0 && repaymentForm.repaymentAmount < repaymentForm.debtAmount"
              :title="`还款后仍欠款：¥${(repaymentForm.debtAmount - repaymentForm.repaymentAmount).toFixed(2)}`"
              type="info"
              :closable="false"
              style="margin-top: 10px;"
            />
            <el-alert
              v-if="repaymentForm.repaymentAmount > 0 && repaymentForm.repaymentAmount >= repaymentForm.debtAmount"
              title="本次还款后订单将全部结清"
              type="success"
              :closable="false"
              style="margin-top: 10px;"
            />
          </el-form-item>
          <el-form-item label="还款日期">
            <el-date-picker
              v-model="repaymentForm.repaymentDate"
              type="date"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledRepaymentDate"
              placeholder="选择还款日期"
              style="width: 100%"
            />
            <el-alert
              title="还款日期不能早于订单创建日期"
              type="info"
              :closable="false"
              style="margin-top: 10px;"
            />
          </el-form-item>
          <el-form-item label="还款方式">
            <el-select v-model="repaymentForm.repaymentType" style="width: 100%" placeholder="请选择还款方式">
              <el-option label="现金支付" value="CASH" />
              <el-option label="微信支付" value="WECHAT" />
              <el-option label="支付宝" value="ALIPAY" />
              <el-option label="银行卡转账" value="BANK" />
              <el-option label="银行转账" value="BANK_TRANSFER" />
              <el-option label="其他" value="OTHER" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="repaymentForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入还款备注（可选）"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定还款</el-button>
        </template>
      </el-dialog>
    </div>
  </el-config-provider>
</template>

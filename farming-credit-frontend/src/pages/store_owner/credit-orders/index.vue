<script lang="ts" setup>
import type { FormInstance } from "element-plus"
import { Delete, Plus, UploadFilled, Document } from "@element-plus/icons-vue"
import dayjs from "dayjs"
import { ElMessage, ElMessageBox } from "element-plus"
import zhCN from "element-plus/es/locale/lang/zh-cn"
import { computed, onMounted, reactive, ref, watch } from "vue"
import { createCreditOrderApi, getCreditOrderListApi, approveCreditOrderApi, rejectCreditOrderApi, getOrderDetailApi } from "@/common/apis/store-credit-order"
import { getFarmerCreditInfoApi, getFarmerSelectApi } from "@/common/apis/store-farmer"
import { useOrderStore } from "@/pinia/stores/order"

import { checkProductStockApi, getProductSelectApi } from "@/common/apis/store-product"

// 搜索表单
const searchForm = reactive({
  farmerName: "",
  status: ""
})

// 订单列表
const orderList = ref<any[]>([])

// 限制日期
function disabledDate(time: Date) {
  const orderDate = dayjs(addForm.orderDate).startOf("day").toDate()
  // 不可选当天之前的日期（当天可选）
  return time.getTime() < orderDate.getTime()
}

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 50
})

// 订单状态映射：英文 -> { 中文文本, tag类型 }
const orderStatusMap: Record<string, { text: string, type: "primary" | "success" | "warning" | "info" | "danger" }> = {
  PENDING: { text: "待审核", type: "info" },
  APPROVED: { text: "已通过", type: "primary" },
  REJECTED: { text: "已拒绝", type: "danger" },
  PARTIAL_PAID: { text: "部分还款", type: "warning" },
  PAID_OFF: { text: "已还清", type: "success" },
  OVERDUE: { text: "已逾期", type: "danger" },
  CANCELLED: { text: "已取消", type: "info" }
}

// 获取状态对应的tag类型
const getStatusTag = (status: string): "primary" | "success" | "warning" | "info" | "danger" => orderStatusMap[status]?.type || "info"

// 获取状态对应的中文文本
const getStatusText = (status: string) => orderStatusMap[status]?.text || status

// 农户选项
const farmerOptions = ref<{ id: number, farmerName: string }[]>([])

// 商品选项
const productOptions = ref<{ id: number, productName: string, salePrice: number }[]>([])

// 加载状态
const loadingOptions = ref(false)
const submitting = ref(false)
const tableLoading = ref(false)

// 新增订单相关
const addDialogVisible = ref(false)
const addFormRef = ref<FormInstance>()

// 当前选中农户的剩余额度
const currentFarmerCredit = ref<{
  availableCredit: number
  totalCreditLimit: number
  usedCredit: number
} | null>(null)

// 默认商品行
const defaultProductItem = {
  productId: undefined,
  quantity: 1,
  price: 0,
  amount: 0
}

const addForm = reactive({
  farmerId: undefined as number | undefined,
  dueDate: "",
  remark: "",
  items: [{ ...defaultProductItem }],
  orderDate: dayjs().format("YYYY-MM-DD")
})

// 计算总金额
const totalAmount = computed(() => {
  return addForm.items.reduce((sum, item) => sum + (item.amount || 0), 0)
})

// 当选择商品时，自动填充单价并计算金额
function handleProductChange(productId: number, index: number) {
  const product = productOptions.value.find(p => p.id === productId)
  if (product) {
    const item = addForm.items[index]
    item.price = Number(product.salePrice) // 确保price是数字类型
    item.amount = item.quantity * item.price
  }
}

// 监听农户选择变化，获取剩余额度
async function handleFarmerChange(farmerId: number) {
  if (!farmerId) {
    currentFarmerCredit.value = null
    return
  }
  try {
    const res = await getFarmerCreditInfoApi(farmerId)
    if (res.code === 200) {
      currentFarmerCredit.value = res.data
    }
  } catch (error) {
    console.error("获取农户额度失败", error)
  }
}

// 计算单行金额（数量变化时）
function calculateItemAmount(index: number) {
  const item = addForm.items[index]
  if (item.productId && item.price) {
    item.amount = item.quantity * Number(item.price)
  } else {
    item.amount = 0
  }
}

// 添加商品行
function addProductRow() {
  addForm.items.push({ ...defaultProductItem })
}

// 删除商品行
function removeProduct(index: number) {
  if (addForm.items.length === 1) {
    ElMessage.warning("至少保留一行商品")
    return
  }
  addForm.items.splice(index, 1)
}

// 重置表单
function resetAddForm() {
  addForm.farmerId = undefined
  addForm.dueDate = ""
  addForm.remark = ""
  addForm.items = [{ ...defaultProductItem }]
  addForm.orderDate = dayjs().format("YYYY-MM-DD")
}

// 加载下拉选项数据
async function loadOptions() {
  loadingOptions.value = true
  try {
    const [farmersRes, productsRes] = await Promise.all([
      getFarmerSelectApi(),
      getProductSelectApi()
    ])
    // 假设API返回的是{ code: number, data: any[] }格式
    farmerOptions.value = (farmersRes as any).data || []
    productOptions.value = (productsRes as any).data || []
  } catch (error) {
    console.error("加载选项失败", error)
    ElMessage.error("加载数据失败，请重试")
  } finally {
    loadingOptions.value = false
  }
}

// 提交新增订单
async function submitAddOrder() {
  if (!addFormRef.value) return

  // 防止重复提交
  if (submitting.value) {
    ElMessage.warning("订单正在创建中，请勿重复提交")
    return
  }

  await addFormRef.value.validate(async (valid) => {
    if (!valid) return

    if (!addForm.farmerId) {
      ElMessage.warning("请选择农户")
      return
    }

    const validItems = addForm.items.filter(item => item.productId && item.quantity > 0)
    if (validItems.length === 0) {
      ElMessage.warning("请至少选择一个商品并填写数量")
      return
    }

    submitting.value = true
    try {
      // 1. 检查农户信用额度
      const creditRes = await getFarmerCreditInfoApi(addForm.farmerId)
      if (creditRes.code !== 200) {
        ElMessage.error("获取农户信用额度失败")
        return
      }
      const creditInfo = creditRes.data
      const available = creditInfo.availableCredit || 0

      if (totalAmount.value > available) {
        ElMessage.error(`信用额度不足！可用额度：¥${available.toFixed(2)}，订单金额：¥${totalAmount.value.toFixed(2)}`)
        return
      }

      // 2. 检查商品库存
      const stockCheckItems = validItems.map(item => ({
        productId: item.productId!,
        quantity: item.quantity
      }))

      const stockRes = await checkProductStockApi(stockCheckItems)
      if (stockRes.code === 200) {
        const insufficient = stockRes.data.filter(item => !item.sufficient)
        if (insufficient.length > 0) {
          const msg = insufficient.map(item =>
            `商品 "${item.productName}" 库存不足（库存：${item.stock}，需要：${item.required}）`
          ).join("；")
          ElMessage.error(msg)
          return
        }
      } else {
        ElMessage.error(stockRes.message || "库存检查失败")
        return
      }

      // 3. 创建订单
      const requestData = {
        farmerId: addForm.farmerId,
        orderDate: addForm.orderDate,
        dueDate: addForm.dueDate,
        remark: addForm.remark || "",
        items: validItems.map(item => ({
          productId: item.productId!,
          quantity: item.quantity,
          price: Number(item.price) // 确保price是数字类型，后端会自动转换为BigDecimal
        }))
      }

      const res = await createCreditOrderApi(requestData)
      if (res.code === 200) {
        const orderNo = res.data?.orderNo || `订单-${res.data?.id || '未知'}`
        ElMessage.success(`订单创建成功！${orderNo}`)
        addDialogVisible.value = false
        resetAddForm()
        // 重置页码为1，确保加载第一页数据，包括新创建的订单
        pagination.current = 1
        await fetchData()
      } else {
        ElMessage.error(res.message || "订单创建失败")
      }
    } catch (error: any) {
      console.error("订单创建失败", error)
      ElMessage.error(error.message || "订单创建失败")
    } finally {
      submitting.value = false
    }
  })
}
// 获取订单列表数据
async function fetchData() {
  tableLoading.value = true
  try {
    const params = {
      currentPage: pagination.current,
      size: pagination.size,
      farmerName: searchForm.farmerName || undefined, // 空字符串转为 undefined
      status: searchForm.status || undefined
      // 如果还有日期范围，可类似处理
    }
    const res = await getCreditOrderListApi(params)
    if (res.code === 200) {
      orderList.value = res.data.list // 注意是 list 不是 records
      pagination.total = res.data.total
    } else {
      ElMessage.error(res.message || "获取订单列表失败")
    }
  } catch (error) {
    console.error("获取订单列表失败", error)
    ElMessage.error("获取订单列表失败")
  } finally {
    tableLoading.value = false
  }
}

// 新增按钮点击
async function handleAdd() {
  addDialogVisible.value = true
  // 每次打开弹窗重新加载最新数据（可根据业务缓存优化）
  await loadOptions()
}

// 查看详情
function handleDetail(row: any) {
  const statusMap: Record<string, string> = {
    'PENDING': '待审核',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝',
    'PARTIAL_PAID': '部分还款',
    'PAID_OFF': '已还清',
    'OVERDUE': '已逾期',
    'CANCELLED': '已取消'
  }

  ElMessageBox.alert(`
    <div style="text-align: left; line-height: 2;">
      <h3 style="border-bottom: 2px solid #409EFF; padding-bottom: 10px;">订单详情</h3>
      <p><strong>订单号：</strong>${row.orderNo}</p>
      <p><strong>农户：</strong>${row.farmerName}</p>
      <p><strong>下单日期：</strong>${row.orderDate}</p>
      <p><strong>应还日期：</strong>${row.dueDate}</p>
      <p><strong>订单总金额：</strong><span style="color: #f56c6c; font-weight: bold;">¥${row.totalAmount?.toFixed(2)}</span></p>
      <p><strong>已还金额：</strong><span style="color: #67c23a;">¥${(row.totalAmount - row.debtAmount).toFixed(2)}</span></p>
      <p><strong>剩余欠款：</strong><span style="color: #e6a23c; font-weight: bold;">¥${row.debtAmount?.toFixed(2)}</span></p>
      <p><strong>订单状态：</strong><el-tag type="${getStatusTag(row.orderStatus)}">${statusMap[row.orderStatus] || row.orderStatus}</el-tag></p>
      ${row.orderStatus === 'OVERDUE' ? `<p><strong style="color: #f56c6c;">逾期天数：</strong>${row.overdueDays || 0}天</p>` : ''}
      <p><strong>备注：</strong>${row.remark || '无'}</p>
      <div style="margin-top: 20px; padding: 10px; background: #f5f7fa; border-radius: 4px;">
        <p style="margin: 0;"><strong>说明：</strong></p>
        <ul style="margin: 5px 0 0 20px; padding: 0;">
          <li>待审核订单可以进行审核通过或拒绝操作</li>
          <li>还款登记请前往"登记回款"页面进行操作</li>
          <li>订单还清后将自动更新为"已还清"状态</li>
        </ul>
      </div>
    </div>
  `, '订单详情', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '确定',
    customClass: 'order-detail-dialog'
  })
}

// 审核通过对话框
const approveDialogVisible = ref(false)
const approveSubmitting = ref(false)
const approveOrderData = reactive({
  id: undefined as number | undefined,
  orderNo: "",
  farmerName: "",
  totalAmount: 0
})

async function submitApprove() {
  if (approveSubmitting.value || !approveOrderData.id) return
  approveSubmitting.value = true
  try {
    const res = await approveCreditOrderApi(approveOrderData.id)
    if (res.code === 200) {
      ElMessage.success("订单已审核通过")
      approveDialogVisible.value = false
      await fetchData()
    } else {
      ElMessage.error(res.message || "审核失败")
    }
  } catch (error: any) {
    ElMessage.error(error.message || "审核失败")
  } finally {
    approveSubmitting.value = false
  }
}

// 拒绝订单对话框
const rejectDialogVisible = ref(false)
const rejectSubmitting = ref(false)
const rejectOrderData = reactive({
  id: undefined as number | undefined,
  orderNo: "",
  farmerName: "",
  totalAmount: 0,
  reason: ""
})

async function submitReject() {
  if (rejectSubmitting.value || !rejectOrderData.id) return
  rejectSubmitting.value = true
  try {
    const res = await rejectCreditOrderApi(rejectOrderData.id!, { reason: rejectOrderData.reason })
    if (res.code === 200) {
      ElMessage.success("订单已拒绝")
      rejectDialogVisible.value = false
      await fetchData()
    } else {
      ElMessage.error(res.message || "拒绝失败")
    }
  } catch (error: any) {
    ElMessage.error(error.message || "拒绝失败")
  } finally {
    rejectSubmitting.value = false
  }
}

// 订单详情对话框
const detailDialogVisible = ref(false)
const orderDetailData = ref<any>(null)

async function handleViewDetail(row: any) {
  try {
    const res = await getOrderDetailApi(row.id)
    if (res.code === 200) {
      orderDetailData.value = res.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(res.message || "获取订单详情失败")
    }
  } catch (error: any) {
    ElMessage.error("获取订单详情失败：" + error.message)
  }
}

function handleApprove(row: any) {
  if (row.orderStatus !== 'PENDING') {
    ElMessage.warning("只有待审核状态的订单才能审核")
    return
  }
  approveOrderData.id = row.id
  approveOrderData.orderNo = row.orderNo
  approveOrderData.farmerName = row.farmerName
  approveOrderData.totalAmount = row.totalAmount
  approveDialogVisible.value = true
}

function handleReject(row: any) {
  if (row.orderStatus !== 'PENDING') {
    ElMessage.warning("只有待审核状态的订单才能拒绝")
    return
  }
  rejectOrderData.id = row.id
  rejectOrderData.orderNo = row.orderNo
  rejectOrderData.farmerName = row.farmerName
  rejectOrderData.totalAmount = row.totalAmount
  rejectOrderData.reason = ""
  rejectDialogVisible.value = true
}

// 页面初始化时可预先加载选项
onMounted(() => {
  fetchData()
  loadOptions()
})

// 监听订单刷新标志，自动刷新订单列表
const orderStore = useOrderStore()
watch(() => orderStore.refreshFlag, () => {
  fetchData()
})

// 文件上传相关函数
function handleUploadSuccess(response: any) {
  if (response.code === 200) {
    ElMessage.success('凭证上传成功')
    // 重新获取订单详情，更新凭证列表
    if (orderDetailData.value) {
      handleViewDetail(orderDetailData.value)
    }
  } else {
    ElMessage.error('凭证上传失败：' + response.message)
  }
}

function handleUploadError(error: any) {
  ElMessage.error('凭证上传失败：' + error.message)
}

function beforeUpload(file: File) {
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  return true
}

function viewAttachment(url: string) {
  window.open(url, '_blank')
}

async function deleteAttachment(attachmentId: number, index: number) {
  try {
    // 调用删除凭证的API
    // const res = await deleteAttachmentApi(attachmentId)
    // if (res.code === 200) {
    //   ElMessage.success('凭证删除成功')
    //   // 从列表中移除
    //   orderDetailData.value?.attachments.splice(index, 1)
    // } else {
    //   ElMessage.error('凭证删除失败：' + res.message)
    // }
    // 模拟删除
    ElMessage.success('凭证删除成功')
    orderDetailData.value?.attachments.splice(index, 1)
  } catch (error: any) {
    ElMessage.error('凭证删除失败：' + error.message)
  }
}
</script>

<template>
  <el-config-provider :locale="zhCN">
    <div class="app-container">
      <!-- 查询区域 -->
      <el-row :gutter="10" class="mb-2">
        <el-col :span="6">
          <el-input v-model="searchForm.farmerName" placeholder="农户姓名" clearable />
        </el-col>
        <el-col :span="6">
          <el-select v-model="searchForm.status" placeholder="订单状态" clearable>
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已逾期" value="OVERDUE" />
            <el-option label="已还清" value="PAID_OFF" />
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-button type="primary" @click="fetchData">
            查询
          </el-button>
        </el-col>
        <el-col :span="2">
          <el-button type="success" @click="handleAdd">
            新增订单
          </el-button>
        </el-col>
      </el-row>

      <!-- 订单列表 -->
      <el-table :data="orderList" border v-loading="tableLoading">
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="farmerName" label="农户" />
        <el-table-column prop="orderDate" label="下单日期" />
        <el-table-column prop="totalAmount" label="总金额" />
        <el-table-column prop="debtAmount" label="欠款" />
        <el-table-column prop="dueDate" label="应还日期" />
        <el-table-column prop="orderStatus" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.orderStatus)">
              {{ getStatusText(row.orderStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <template v-if="row.orderStatus === 'PENDING'">
              <el-button size="small" type="success" @click="handleApprove(row)" :disabled="approveSubmitting">
                审核通过
              </el-button>
              <el-button size="small" type="danger" @click="handleReject(row)" :disabled="rejectSubmitting">
                拒绝
              </el-button>
            </template>
          </template>
        </el-table-column>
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

      <!-- 订单详情弹窗 -->
      <el-dialog
        v-model="detailDialogVisible"
        title="订单详情"
        width="800px"
        v-if="orderDetailData"
      >
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ orderDetailData.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="下单日期">{{ orderDetailData.orderDate }}</el-descriptions-item>
          <el-descriptions-item label="农户">{{ orderDetailData.farmerName }}</el-descriptions-item>
          <el-descriptions-item label="创建人">{{ orderDetailData.creatorName }}</el-descriptions-item>
          <el-descriptions-item label="订单总金额">¥{{ orderDetailData.totalAmount?.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="已还金额">¥{{ orderDetailData.paidAmount?.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="待还金额">¥{{ orderDetailData.debtAmount?.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="应还日期">{{ orderDetailData.dueDate }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusTag(orderDetailData.orderStatus)">
              {{ getStatusText(orderDetailData.orderStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="逾期天数" v-if="orderDetailData.overdueDays">
            {{ orderDetailData.overdueDays }}天
          </el-descriptions-item>
          <el-descriptions-item label="逾期费用" v-if="orderDetailData.overdueFee">
            ¥{{ orderDetailData.overdueFee?.toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="审核人" v-if="orderDetailData.approverName">
            {{ orderDetailData.approverName }}
          </el-descriptions-item>
          <el-descriptions-item label="审核时间" v-if="orderDetailData.approveTime">
            {{ orderDetailData.approveTime }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2" v-if="orderDetailData.remark">
            {{ orderDetailData.remark }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>商品明细</el-divider>
        <el-table :data="orderDetailData.items" border>
          <el-table-column prop="productName" label="商品名称" />
          <el-table-column prop="specification" label="规格" width="120" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="price" label="单价" width="100">
            <template #default="{ row }">¥{{ row.price?.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="100">
            <template #default="{ row }">¥{{ row.amount?.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <!-- 凭证上传区域 -->
        <el-divider v-if="orderDetailData">凭证管理</el-divider>
        <div v-if="orderDetailData" class="attachment-section">
          <el-upload
            class="upload-demo"
            drag
            action="/api/v1/oss/upload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
            :data="{ orderId: orderDetailData.id }"
            multiple
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">拖拽文件到此处，或 <em>点击上传</em></div>
            <template #tip>
              <div class="el-upload__tip">
                支持上传图片、PDF等格式的凭证文件，单文件不超过10MB
              </div>
            </template>
          </el-upload>

          <!-- 已上传的凭证列表 -->
          <div v-if="orderDetailData.attachments && orderDetailData.attachments.length > 0" class="attachment-list">
            <h4>已上传的凭证：</h4>
            <el-card v-for="(attachment, index) in orderDetailData.attachments" :key="index" class="attachment-card">
              <div class="attachment-info">
                <el-icon class="attachment-icon"><document /></el-icon>
                <span class="attachment-name">{{ attachment.fileName }}</span>
                <el-button size="small" type="primary" @click="viewAttachment(attachment.url)">
                  查看
                </el-button>
                <el-button size="small" type="danger" @click="deleteAttachment(attachment.id, index)">
                  删除
                </el-button>
              </div>
            </el-card>
          </div>
        </div>

        <template #footer>
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>

      <!-- 审核通过弹窗 -->
      <el-dialog
        v-model="approveDialogVisible"
        title="审核通过"
        width="600px"
        @close="approveSubmitting = false"
      >
        <el-form label-width="120px" @submit.prevent>
          <el-form-item label="订单号">
            <el-input :value="approveOrderData.orderNo" disabled />
          </el-form-item>
          <el-form-item label="农户">
            <el-input :value="approveOrderData.farmerName" disabled />
          </el-form-item>
          <el-form-item label="订单金额">
            <el-input :value="`¥${approveOrderData.totalAmount?.toFixed(2)}`" disabled />
          </el-form-item>
          <el-alert
            title="确认审核通过该订单吗？"
            type="success"
            :closable="false"
            style="margin-top: 16px;"
          />
        </el-form>
        <template #footer>
          <el-button @click="approveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitApprove" :loading="approveSubmitting" :disabled="approveSubmitting" @keyup.enter.native="submitApprove">通过</el-button>
        </template>
      </el-dialog>

      <!-- 拒绝订单弹窗 -->
      <el-dialog
        v-model="rejectDialogVisible"
        title="拒绝订单"
        width="600px"
        @close="rejectSubmitting = false"
      >
        <el-form :model="rejectOrderData" label-width="120px" @submit.prevent>
          <el-form-item label="订单号">
            <el-input :value="rejectOrderData.orderNo" disabled />
          </el-form-item>
          <el-form-item label="农户">
            <el-input :value="rejectOrderData.farmerName" disabled />
          </el-form-item>
          <el-form-item label="订单金额">
            <el-input :value="`¥${rejectOrderData.totalAmount?.toFixed(2)}`" disabled />
          </el-form-item>
          <el-form-item label="拒绝理由">
            <el-input
              v-model="rejectOrderData.reason"
              type="textarea"
              :rows="4"
              placeholder="请输入拒绝理由，农户将看到此信息（可选）"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button type="button" @click="submitReject" :loading="rejectSubmitting" :disabled="rejectSubmitting">拒绝</el-button>
        </template>
      </el-dialog>

      <!-- 新增订单弹窗 -->
      <el-dialog v-model="addDialogVisible" title="新增赊销订单" width="750px" @close="resetAddForm">
        <!-- 添加加载状态 -->
        <div v-if="loadingOptions" class="dialog-loading">
          <el-skeleton :rows="6" animated />
        </div>
        <el-form v-else :model="addForm" label-width="100px" ref="addFormRef" @submit.prevent>
          <el-form-item
            label="农户"
            prop="farmerId"
            :rules="[{ required: true, message: '请选择农户' }]"
            class="form-item-spacing"
          >
            <el-select v-model="addForm.farmerId" placeholder="请选择农户" filterable style="width: 100%" @change="handleFarmerChange">
              <el-option v-for="item in farmerOptions" :key="item.id" :label="item.farmerName" :value="item.id" />
            </el-select>
          </el-form-item>

          <!-- 显示农户剩余额度 -->
          <el-alert
            v-if="currentFarmerCredit"
            :title="`剩余额度：￥${currentFarmerCredit.availableCredit.toFixed(2)} | 总额度：￥${currentFarmerCredit.totalCreditLimit.toFixed(2)} | 已用额度：￥${currentFarmerCredit.usedCredit.toFixed(2)}`"
            :type="currentFarmerCredit.availableCredit < 0 ? 'error' : 'success'"
            show-icon
            style="margin-bottom: 16px"
          />

          <el-form-item
            label="应还日期"
            prop="dueDate"
            :rules="[{ required: true, message: '请选择应还日期' }]"
            class="form-item-spacing"
          >
            <el-date-picker v-model="addForm.dueDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" :disabled-date="disabledDate" />
          </el-form-item>

          <el-form-item label="订单备注" prop="remark" class="form-item-spacing">
            <el-input v-model="addForm.remark" type="textarea" :rows="2" placeholder="选填" />
          </el-form-item>

          <el-divider>商品明细</el-divider>

          <!-- 商品行：使用 Grid 布局确保对齐 -->
          <div v-for="(item, index) in addForm.items" :key="index" class="product-row-grid">
            <!-- 商品选择列 -->
            <div class="product-select">
              <el-form-item
                :label="`商品${index + 1}`"
                :prop="`items.${index}.productId`"
                :rules="[{ required: true, message: '请选择商品' }]"
                label-width="60px"
              >
                <el-select
                  v-model="item.productId"
                  placeholder="请选择"
                  filterable
                  @change="(val) => handleProductChange(val, index)"
                  style="width: 100%;"
                >
                  <el-option
                    v-for="p in productOptions"
                    :key="p.id"
                    :label="`${p.productName} (¥${p.salePrice})`"
                    :value="p.id"
                  />
                </el-select>
              </el-form-item>
            </div>

            <!-- 数量列 -->
            <div class="product-quantity">
              <el-form-item
                :prop="`items.${index}.quantity`"
                :rules="[
                  { required: true, message: '请输入数量' },
                  { type: 'number', min: 1, message: '数量必须为正整数' },
                ]"
                label-width="0"
              >
                <el-input-number
                  v-model="item.quantity"
                  :min="1"
                  placeholder="数量"
                  controls-position="right"
                  @change="() => calculateItemAmount(index)"
                  style="width: 100%;"
                />
              </el-form-item>
            </div>

            <!-- 单行金额列 -->
            <div class="product-amount">
              <el-form-item label-width="0">
                <span class="amount-text">¥ {{ item.amount.toFixed(2) }}</span>
              </el-form-item>
            </div>

            <!-- 删除按钮列 -->
            <div class="product-delete">
              <el-form-item label-width="0">
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="removeProduct(index)"
                  title="删除"
                />
              </el-form-item>
            </div>
          </div>

          <el-button type="primary" plain :icon="Plus" @click="addProductRow" class="add-product-btn">
            添加商品
          </el-button>

          <div class="total-amount-row">
            <span class="total-label">合计金额</span>
            <span class="total-value">¥ {{ totalAmount.toFixed(2) }}</span>
          </div>
        </el-form>

        <template #footer>
          <span class="dialog-footer">
            <el-button @click="addDialogVisible = false">取消</el-button>
            <el-button type="button" @click="submitAddOrder" :loading="submitting" :disabled="submitting">确认创建</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </el-config-provider>
</template>

<style scoped>
/* 全局辅助类 */
.mb-2 {
  margin-bottom: 16px;
}
.mt-2 {
  margin-top: 16px;
}

/* 对话框加载骨架屏 */
.dialog-loading {
  padding: 20px;
}

/* 表单项间距 */
.form-item-spacing {
  margin-bottom: 16px;
}

/* 订单详情对话框样式 */
:deep(.order-detail-dialog) {
  width: 600px;
}

:deep(.order-detail-dialog .el-message-box__header) {
  border-bottom: 1px solid #e6e6e6;
  padding-bottom: 15px;
}

:deep(.order-detail-dialog .el-message-box__content) {
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
}

/* 商品行网格布局（核心修改） */
.product-row-grid {
  display: grid;
  grid-template-columns: 1fr 140px 120px 40px;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #e6e6e6;
}

/* 商品选择列自适应 */
.product-select {
  min-width: 0; /* 防止内容溢出 */
}

/* 数量列宽度固定，输入框占满 */
.product-quantity {
  width: 100%;
}

.product-quantity .el-input-number {
  width: 100%;
}

.product-quantity .el-input-number .el-input__wrapper {
  height: 32px;
  padding: 0 8px;
}

/* 金额列右对齐，行高与输入框一致 */
.product-amount {
  text-align: right;
  font-weight: bold;
  color: #333;
  line-height: 32px;
  white-space: nowrap;
}

/* 删除按钮居中 */
.product-delete {
  text-align: center;
}

.product-delete .el-button {
  margin-left: 0; /* 移除多余外边距 */
}

/* 添加商品按钮 */
.add-product-btn {
  margin-top: 8px;
}

/* 合计金额行 */
.total-amount-row {
  margin-top: 20px;
  padding: 12px 0;
  border-top: 1px solid #ddd;
  font-size: 16px;
  font-weight: bold;
  color: #555;
  text-align: right;
}

.el-form-item__label {
  font-weight: 500;
  color: #333;
}
.el-input-number,
.el-select {
  border-radius: 4px;
}

/* 凭证上传区域样式 */
.attachment-section {
  margin-top: 20px;
}

.upload-demo {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  padding: 20px;
  text-align: center;
  margin-bottom: 20px;
}

.attachment-list {
  margin-top: 20px;
}

.attachment-list h4 {
  margin-bottom: 10px;
  color: #333;
}

.attachment-card {
  margin-bottom: 10px;
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.attachment-icon {
  font-size: 20px;
  color: #409eff;
}

.attachment-name {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.upload-demo .el-upload__tip {
  margin-top: 10px;
  color: #999;
  font-size: 12px;
}
</style>

<!-- 全局样式：审核和拒绝对话框样式 -->
<style>
/* 审核通过确认对话框样式 */
.order-confirm-dialog {
  padding: 20px !important;
}

.order-confirm-dialog .el-message-box__header {
  padding-bottom: 15px !important;
  border-bottom: 1px solid #ebeef5 !important;
}

.order-confirm-dialog .el-message-box__title {
  font-size: 18px !important;
  font-weight: 600 !important;
  color: #303133 !important;
}

.order-confirm-dialog .el-message-box__content {
  padding: 20px 0 !important;
  font-size: 14px !important;
  line-height: 2 !important;
}

.order-confirm-dialog .el-message-box__content strong {
  font-weight: 600 !important;
}

.order-confirm-dialog .el-message-box__btns {
  padding-top: 15px !important;
}

/* 拒绝订单对话框样式 */
.order-reject-dialog {
  padding: 20px !important;
}

.order-reject-dialog .el-message-box__header {
  padding-bottom: 15px !important;
  border-bottom: 1px solid #ebeef5 !important;
}

.order-reject-dialog .el-message-box__title {
  font-size: 18px !important;
  font-weight: 600 !important;
  color: #303133 !important;
}

.order-reject-dialog .el-message-box__content {
  padding: 20px 0 !important;
  font-size: 14px !important;
  line-height: 2 !important;
}

.order-reject-dialog .el-message-box__input {
  margin-top: 15px !important;
}

.order-reject-dialog .el-textarea__inner {
  min-height: 100px !important;
  font-size: 14px !important;
}

.order-reject-dialog .el-message-box__btns {
  padding-top: 15px !important;
}
</style>

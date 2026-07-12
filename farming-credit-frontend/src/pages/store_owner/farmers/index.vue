<script lang="ts" setup>
import { reactive, ref, onMounted } from "vue"
import { getStoreFarmerListApi, setFarmerCreditApi } from "@/common/apis/store-farmer"
import type { StoreFarmerInfo } from "@/common/apis/store-farmer/type"
import { ElMessage, ElMessageBox } from 'element-plus'

const searchForm = reactive({
  farmerName: "",
  phone: ""
})

const farmerList = ref<StoreFarmerInfo[]>([])

const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const loading = ref(false)

const creditDialogVisible = ref(false)
const selectedFarmer = ref<StoreFarmerInfo | null>(null)
const creditForm = reactive({
  creditLimit: 0,
  remark: ''
})

const detailDialogVisible = ref(false)
const viewFarmer = ref<StoreFarmerInfo | null>(null)

async function handleViewDetail(row: StoreFarmerInfo) {
  viewFarmer.value = row
  detailDialogVisible.value = true
}

function getCreditLevelType(level: string | undefined): string {
  if (!level) return 'info'
  if (level.includes('优秀')) return 'success'
  if (level.includes('良好')) return 'success'
  if (level.includes('一般')) return 'warning'
  if (level.includes('较差')) return 'danger'
  if (level.includes('差')) return 'danger'
  return 'info'
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getStoreFarmerListApi({
      page: pagination.current,
      size: pagination.size,
      farmerName: searchForm.farmerName || undefined,
      phone: searchForm.phone || undefined
    })
    console.log('农户列表响应:', res)
    // 后端返回的是 Page 对象，格式为 { records, total, ... }
    farmerList.value = res.data.records || res.data.list || []
    pagination.total = res.data.total || 0
    console.log('农户列表数据:', farmerList.value)
  } catch (error) {
    console.error('获取农户列表失败:', error)
    ElMessage.error('获取农户列表失败')
  } finally {
    loading.value = false
  }
}

function handleSetCredit(row: StoreFarmerInfo) {
  selectedFarmer.value = row
  creditForm.creditLimit = Number(row.totalCreditLimit) || 0
  creditForm.remark = ''
  creditDialogVisible.value = true
}

async function submitCredit() {
  if (!selectedFarmer.value) return

  try {
    const res = await setFarmerCreditApi(selectedFarmer.value.id, {
      creditLimit: creditForm.creditLimit,
      remark: creditForm.remark
    })

    if (res.code === 200) {
      ElMessage.success('信用额度设置成功')
      creditDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(res.message || '设置失败')
    }
  } catch (error: any) {
    ElMessage.error('设置失败：' + error.message)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div>
    <el-row :gutter="10" class="mb-2">
      <el-col :span="6">
        <el-input v-model="searchForm.farmerName" placeholder="农户姓名" clearable />
      </el-col>
      <el-col :span="6">
        <el-input v-model="searchForm.phone" placeholder="手机号" clearable />
      </el-col>
      <el-col :span="2">
        <el-button type="primary" @click="fetchData">
          查询
        </el-button>
      </el-col>
    </el-row>

    <el-table :data="farmerList" border stripe>
      <el-table-column prop="farmerName" label="姓名" />
      <el-table-column prop="phone" label="手机号" />
      <el-table-column prop="village" label="村组" />
      <el-table-column prop="totalCreditLimit" label="信用额度" />
      <el-table-column prop="totalDebt" label="当前欠款" />
      <el-table-column prop="creditLevel" label="信用等级" />
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="230">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="handleViewDetail(row)">
            查看详情
          </el-button>
          <el-button size="small" type="success" @click="handleSetCredit(row)">
            设置额度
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

    <!-- 设置信用额度对话框 -->
    <el-dialog
      v-model="creditDialogVisible"
      :title="`设置信用额度 - ${selectedFarmer?.farmerName || ''}`"
      width="500px"
    >
      <el-form :model="creditForm" label-width="100px">
        <el-form-item label="当前信用额度">
          <el-input-number
            v-model="creditForm.creditLimit"
            :min="0"
            :step="100"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注说明">
          <el-input
            v-model="creditForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入调整信用额度的原因或说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="creditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCredit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 农户详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`农户详情 - ${viewFarmer?.farmerName || ''}`"
      width="900px"
    >
      <el-descriptions :column="2" border v-if="viewFarmer">
        <el-descriptions-item label="农户编号">{{ viewFarmer.id }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ viewFarmer.farmerName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ viewFarmer.phone }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ viewFarmer.idCard || '-' }}</el-descriptions-item>
        <el-descriptions-item label="村组">{{ viewFarmer.village }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ viewFarmer.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="信用额度">
          <el-tag type="success">¥{{ viewFarmer.totalCreditLimit?.toFixed(2) || '0.00' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前欠款">
          <el-tag :type="viewFarmer.totalDebt! > 0 ? 'warning' : 'info'">
            ¥{{ viewFarmer.totalDebt?.toFixed(2) || '0.00' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="可用额度">
          <el-tag type="primary">
            ¥{{ ((viewFarmer.totalCreditLimit || 0) - (viewFarmer.totalDebt || 0)).toFixed(2) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="信用等级">
          <el-tag :type="getCreditLevelType(viewFarmer.creditLevel)">
            {{ viewFarmer.creditLevel || '未评估' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ viewFarmer.createTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewFarmer.status === 1 ? 'success' : 'danger'">
            {{ viewFarmer.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

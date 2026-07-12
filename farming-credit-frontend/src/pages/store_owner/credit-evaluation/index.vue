<script lang="ts" setup>
import { reactive, ref, onMounted } from "vue"
import { ElMessage, ElLoading } from 'element-plus'
import { getCreditEvalListApi, triggerCreditEvalApi } from '@/common/apis/store-credit-eval'

const evalList = ref<any[]>([])
const loading = ref(false)
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

function levelTag(level: string) {
  const levelMap: Record<string, string> = {
    'EXCELLENT': '优秀',
    'GOOD': '良好',
    'NORMAL': '一般',
    'POOR': '较差',
    'BAD': '差'
  }
  const tagMap: Record<string, "primary" | "success" | "info" | "warning" | "danger"> = {
    '优秀': "success",
    '良好': "info",
    '一般': "primary",
    '较差': "warning",
    '差': "danger"
  }
  const chineseLevel = levelMap[level] || level
  return tagMap[chineseLevel] || "primary"
}

function getChineseLevel(level: string) {
  const levelMap: Record<string, string> = {
    'EXCELLENT': '优秀',
    'GOOD': '良好',
    'NORMAL': '一般',
    'POOR': '较差',
    'BAD': '差'
  }
  return levelMap[level] || level
}

// 获取信用评估列表
async function fetchCreditEvalList() {
  try {
    loading.value = true
    const res = await getCreditEvalListApi({
      current: pagination.current,
      size: pagination.size
    })
    if (res.code === 200) {
      evalList.value = res.data.records || []
      pagination.total = res.data.total || 0
    }
  } catch (error: any) {
    ElMessage.error('获取评估列表失败：' + error.message)
  } finally {
    loading.value = false
  }
}

// 重新评估
async function triggerEval(row: any) {
  try {
    console.log('触发重新评估，农户ID:', row.farmerId)
    const loadingInstance = ElLoading.service({
      lock: true,
      text: '正在评估中...',
      background: 'rgba(0, 0, 0, 0.7)'
    })

    const res = await triggerCreditEvalApi(row.farmerId)
    console.log('重新评估响应:', res)
    if (res.code === 200) {
      ElMessage.success('评估成功')
      // 重新获取评估列表
      await fetchCreditEvalList()
    }
  } catch (error: any) {
    console.error('重新评估失败:', error)
    ElMessage.error('评估失败：' + error.message)
  } finally {
    ElLoading.service().close()
  }
}

onMounted(() => {
  fetchCreditEvalList()
})
</script>

<template>
  <div class="credit-evaluation">
    <el-table :data="evalList" border v-loading="loading" stripe style="width: 100%">
      <el-table-column prop="farmerName" label="农户" />
      <el-table-column prop="evaluationDate" label="评估日期" />
      <el-table-column prop="score" label="评分" />
      <el-table-column prop="level" label="等级">
        <template #default="{ row }">
          <el-tag :type="levelTag(row.level)">
            {{ getChineseLevel(row.level) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="repaymentRate" label="还款准时率" />
      <el-table-column prop="avgOverdueDays" label="平均逾期" />
      <el-table-column prop="totalOverdueCount" label="逾期次数" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button size="small" @click="triggerEval(row)">
            重新评估
          </el-button>
        </template>
      </el-table-column>
      <template #empty>
        <div class="empty-state">
          <el-empty description="暂无信用评估数据" />
          <el-button type="primary" @click="fetchCreditEvalList" style="margin-top: 16px">
            刷新数据
          </el-button>
        </div>
      </template>
    </el-table>

    <el-pagination
      v-model:current-page="pagination.current"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next"
      class="mt-2"
      @size-change="fetchCreditEvalList"
      @current-change="fetchCreditEvalList"
    />
  </div>
</template>

<style scoped>
.credit-evaluation {
  padding: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}
</style>

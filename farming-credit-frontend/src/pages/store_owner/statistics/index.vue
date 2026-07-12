<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { getStoreOwnerStatisticsApi, getSalesTrendApi, getHotProductsApi, getDebtRankingApi } from '@/common/apis/store-statistics'
import { useUserStore } from '@/pinia/stores/user'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const userStore = useUserStore()
const currentStoreId = ref<number>(1) // TODO: 从用户信息中获取

const loading = ref(false)
const statistics = ref({
  totalSales: 0,
  totalOrders: 0,
  totalCustomers: 0
})

const dateRange = ref<[Date, Date] | null>(null)
const salesTrendChart = ref<any>(null)
const hotProductsChart = ref<any>(null)
const debtRankingData = ref<any[]>([])

async function fetchStatistics() {
  loading.value = true
  try {
    const startDate = dateRange.value ? dateRange.value[0].toISOString().split('T')[0] : undefined
    const endDate = dateRange.value ? dateRange.value[1].toISOString().split('T')[0] : undefined
    
    const res = await getStoreOwnerStatisticsApi(currentStoreId.value, startDate, endDate)
    if (res.code === 200 && res.data) {
      statistics.value = res.data
      renderSalesTrend(startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], endDate || new Date().toISOString().split('T')[0])
      renderHotProducts()
      fetchDebtRanking()
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

async function renderSalesTrend(startDate: string, endDate: string) {
  try {
    const res = await getSalesTrendApi(currentStoreId.value, startDate, endDate, 'day')
    if (res.code === 200 && res.data) {
      const chartDom = document.getElementById('sales-trend-chart')
      if (chartDom) {
        salesTrendChart.value = echarts.init(chartDom)
        const data = Object.entries(res.data).map(([date, sales]: [string, any]) => ({ date, sales }))
        const option = {
          xAxis: {
            type: 'category',
            data: data.map((item: any) => item.date)
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            data: data.map((item: any) => item.sales),
            type: 'line',
            smooth: true,
            areaStyle: {}
          }]
        }
        salesTrendChart.value.setOption(option)
      }
    }
  } catch (error) {
    console.error('渲染销售趋势图失败', error)
  }
}

async function renderHotProducts() {
  try {
    const res = await getHotProductsApi(currentStoreId.value, 10)
    if (res.code === 200 && res.data) {
      const chartDom = document.getElementById('hot-products-chart')
      if (chartDom) {
        hotProductsChart.value = echarts.init(chartDom)
        const option = {
          xAxis: {
            type: 'value'
          },
          yAxis: {
            type: 'category',
            data: res.data.map((p: any) => p.productName).reverse()
          },
          series: [{
            type: 'bar',
            data: res.data.map((p: any) => p.salesCount).reverse(),
            showBackground: true
          }]
        }
        hotProductsChart.value.setOption(option)
      }
    }
  } catch (error) {
    console.error('渲染热销商品图失败', error)
  }
}

async function fetchDebtRanking() {
  try {
    const res = await getDebtRankingApi(currentStoreId.value, 10)
    if (res.code === 200 && res.data) {
      debtRankingData.value = res.data
    }
  } catch (error) {
    console.error('获取欠款排行失败', error)
  }
}

onMounted(() => {
  fetchStatistics()
  window.addEventListener('resize', () => {
    salesTrendChart.value?.resize()
    hotProductsChart.value?.resize()
  })
})
</script>

<template>
  <div v-loading="loading">
    <el-form :inline="true">
      <el-form-item label="时间范围">
        <el-date-picker 
          v-model="dateRange" 
          type="daterange" 
          range-separator="至" 
          start-placeholder="开始日期" 
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchStatistics">
          查询
        </el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">总销售额</div>
            <div class="stat-value">¥{{ statistics.totalSales?.toFixed(2) || '0.00' }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">总订单数</div>
            <div class="stat-value">{{ statistics.totalOrders || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">客户数</div>
            <div class="stat-value">{{ statistics.totalCustomers || 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header>
            销售额趋势
          </template>
          <div id="sales-trend-chart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-4">
      <el-col :span="12">
        <el-card>
          <template #header>
            热销商品
          </template>
          <div id="hot-products-chart" style="height: 250px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            客户欠款排行
          </template>
          <el-table :data="debtRankingData" border stripe height="250">
            <el-table-column prop="farmerName" label="客户" />
            <el-table-column prop="debtAmount" label="欠款金额" />
            <el-table-column prop="overdueDays" label="逾期天数" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.mt-4 {
  margin-top: 16px;
}
.mb-4 {
  margin-bottom: 16px;
}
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
  color: #409eff;
  margin-top: 8px;
}
</style>

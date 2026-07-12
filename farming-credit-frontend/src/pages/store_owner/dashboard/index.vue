<script lang="ts" setup>
import { computed, onActivated, onMounted, ref, nextTick } from 'vue'
import { getStoreDashboardApi, getSalesTrendApi, getHotProductsApi, getDebtRankingApi, getRepaymentTrendApi } from '@/common/apis/dashboard'
import { useUserStore } from '@/pinia/stores/user'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
console.log('[Store Dashboard] 组件初始化，userStore:', userStore)
console.log('[Store Dashboard] 初始 userInfo:', userStore.userInfo)
// 使用 computed 让 storeId 跟随用户信息变化
const currentStoreId = computed(() => {
  const id = userStore.userInfo?.storeId
  console.log('[Store Dashboard] currentStoreId computed 被调用，返回:', id)
  return id
})

const loading = ref(false)

// 销售分析数据
const salesStats = ref([
  { label: '今日销售额', value: '¥0', icon: 'Money' },
  { label: '本周销售额', value: '¥0', icon: 'Money' },
  { label: '本月销售额', value: '¥0', icon: 'Money' },
  { label: '赊销占比', value: '0%', icon: 'PieChart' }
])

// 回款分析数据
const repaymentStats = ref([
  { label: '回款率', value: '0%', icon: 'Wallet' },
  { label: '逾期率', value: '0%', icon: 'Warning' },
  { label: '应收账款', value: '¥0', icon: 'Document' },
  { label: '逾期金额', value: '¥0', icon: 'WarningFilled' }
])

// 客户分析数据
const customerStats = ref([
  { label: '客户总数', value: 0, icon: 'User' },
  { label: '新增客户', value: 0, icon: 'UserFilled' },
  { label: '活跃客户', value: 0, icon: 'UserChecked' },
  { label: '失信客户', value: 0, icon: 'CircleClose' }
])

const recentOrders = ref<any[]>([])
const salesTrendChart = ref<any>(null)
const hotProductsChart = ref<any>(null)
const repaymentTrendChart = ref<any>(null)
const customerCreditChart = ref<any>(null)
const debtTop10Chart = ref<any>(null)

async function fetchDashboard() {
  console.log('[Store Dashboard] fetchDashboard 被调用')
  console.log('[Store Dashboard] 当前 userInfo:', userStore.userInfo)
  console.log('[Store Dashboard] 当前 storeId:', currentStoreId.value)

  // 如果没有用户信息，先获取
  if (!userStore.userInfo || !userStore.userInfo.storeId) {
    console.log('[Store Dashboard] 用户信息不存在，先获取用户信息')
    try {
      await userStore.getInfo()
      console.log('[Store Dashboard] 用户信息获取成功:', userStore.userInfo)
    } catch (e) {
      console.error('[Store Dashboard] 获取用户信息失败', e)
      ElMessage.error('获取用户信息失败')
      return
    }
  }

  // 如果还是没有 storeId，就不继续了
  if (!currentStoreId.value) {
    console.log('[Store Dashboard] 仍然没有 storeId，无法获取数据')
    return
  }

  loading.value = true
  try {
    console.log('[Store Dashboard] 开始获取店主仪表盘数据，storeId:', currentStoreId.value)
    const res = await getStoreDashboardApi(currentStoreId.value)
    console.log('[Store Dashboard] 仪表盘 API 响应:', res)

    if (res.code === 200 && res.data) {
      const data = res.data
      console.log('[Store Dashboard] 仪表盘数据:', data)

      // 更新销售分析数据
      const totalSales = data.salesStatistics?.monthSales || 0
      const creditSales = data.salesStatistics?.creditSalesRatio || 0
      salesStats.value = [
        { label: '今日销售额', value: `¥${data.salesStatistics?.todaySales || 0}`, icon: 'Money' },
        { label: '本周销售额', value: `¥${data.salesStatistics?.weekSales || 0}`, icon: 'Money' },
        { label: '本月销售额', value: `¥${totalSales}`, icon: 'Money' },
        { label: '赊销占比', value: `${(creditSales * 100).toFixed(1)}%`, icon: 'PieChart' }
      ]

      // 更新回款分析数据
      const repaymentRate = data.repaymentStatistics?.repaymentRate || 0
      const overdueRate = data.repaymentStatistics?.overdueRate || 0
      repaymentStats.value = [
        { label: '回款率', value: `${(repaymentRate * 100).toFixed(1)}%`, icon: 'Wallet' },
        { label: '逾期率', value: `${(overdueRate * 100).toFixed(1)}%`, icon: 'Warning' },
        { label: '应收账款', value: `¥${data.repaymentStatistics?.totalDebt || 0}`, icon: 'Document' },
        { label: '逾期金额', value: `¥${data.repaymentStatistics?.overdueDebt || 0}`, icon: 'WarningFilled' }
      ]

      // 更新客户分析数据
      customerStats.value = [
        { label: '客户总数', value: data.customerStatistics?.totalCustomerCount || 0, icon: 'User' },
        { label: '新增客户', value: data.customerStatistics?.newCustomerCount || 0, icon: 'UserFilled' },
        { label: '活跃客户', value: data.customerStatistics?.activeCustomerCount || 0, icon: 'UserChecked' },
        { label: '失信客户', value: 0, icon: 'CircleClose' }
      ]

      // 更新最近订单
      recentOrders.value = data.upcomingRepayments || []

      // 渲染图表
      await nextTick()
      renderSalesTrend()
      renderHotProducts(data.productRanking || [])
      renderRepaymentTrend()
      renderCustomerCredit(data.customerStatistics?.creditLevelDistribution || {})
      renderDebtTop10(data.customerDebtRanking || [])
    }
  } catch (error) {
    console.error('[Store Dashboard] 获取仪表盘数据失败', error)
  } finally {
    loading.value = false
  }
}

async function renderSalesTrend() {
  try {
    const endDate = new Date().toISOString().split('T')[0]
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const res = await getSalesTrendApi(currentStoreId.value, startDate, endDate, 'day')
    console.log('销售趋势 API 响应:', res)

    if (res.code === 200 && res.data) {
      // 后端返回的是 Map<String, BigDecimal> 格式，需要转换为数组
      const trendData = []
      const data = res.data

      // 检查是否是对象格式（Map）
      if (typeof data === 'object' && !Array.isArray(data)) {
        Object.entries(data).forEach(([date, sales]) => {
          trendData.push({ date, sales })
        })
        // 按日期排序
        trendData.sort((a, b) => a.date.localeCompare(b.date))
      } else if (Array.isArray(data)) {
        // 如果已经是数组，直接使用
        trendData.push(...data)
      }

      console.log('转换后的销售趋势数据:', trendData)

      const chartDom = document.getElementById('sales-trend-chart')
      if (chartDom && trendData.length > 0) {
        salesTrendChart.value = echarts.init(chartDom)
        const option = {
          tooltip: {
            trigger: 'axis',
            formatter: function (params) {
              const date = params[0].name
              const sales = params[0].value
              return `<div style="padding: 8px;">
                <div style="font-weight: bold; margin-bottom: 4px;">${date}</div>
                <div style="color: #409eff;">销售额：¥${sales}</div>
              </div>`
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            top: '10%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: trendData.map((item: any) => item.date),
            axisLabel: { rotate: 45 }
          },
          yAxis: {
            type: 'value',
            axisLabel: { formatter: '¥{value}' }
          },
          series: [
            {
              name: '销售额',
              data: trendData.map((item: any) => item.sales),
              type: 'line',
              smooth: true,
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
                  { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
                ])
              },
              symbol: 'circle',
              symbolSize: 10,
              itemStyle: {
                color: '#409eff',
                borderWidth: 2,
                borderColor: '#409eff'
              },
              emphasis: {
                focus: 'series',
                symbolSize: 14,
                itemStyle: {
                  borderWidth: 3,
                  borderColor: '#409eff'
                },
                label: {
                  show: true,
                  fontSize: 16,
                  fontWeight: 'bold',
                  distance: 8
                }
              },
              label: {
                show: false,
                position: 'top',
                formatter: function (params) {
                  return '¥' + params.value
                },
                color: '#409eff',
                fontSize: 16,
                fontWeight: 'bold',
                distance: 8
              }
            }
          ]
        }
        salesTrendChart.value.setOption(option)

        // 添加点击事件监听器
        salesTrendChart.value.on('click', function (params) {
          if (params.componentType === 'series') {
            const date = params.name
            const sales = params.value
            ElMessage({
              message: `${date} 的赊销金额为：¥${sales}`,
              type: 'info',
              duration: 3000,
              showClose: true
            })
          }
        })
      } else if (chartDom) {
        // 没有数据时显示提示
        salesTrendChart.value = echarts.init(chartDom)
        const option = {
          title: {
            text: '暂无数据',
            left: 'center',
            top: 'center',
            textStyle: { color: '#999', fontSize: 14 }
          }
        }
        salesTrendChart.value.setOption(option)
      }
    }
  } catch (error) {
    console.error('渲染销售趋势图失败', error)
  }
}

async function renderRepaymentTrend() {
  try {
    const endDate = new Date().toISOString().split('T')[0]
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const res = await getRepaymentTrendApi(currentStoreId.value, startDate, endDate, 'day')
    console.log('回款趋势 API 响应:', res)

    if (res.code === 200 && res.data) {
      // 后端返回的是 Map<String, BigDecimal> 格式，需要转换为数组
      const trendData = []
      const data = res.data

      // 检查是否是对象格式（Map）
      if (typeof data === 'object' && !Array.isArray(data)) {
        Object.entries(data).forEach(([date, amount]) => {
          trendData.push({ date, amount })
        })
        // 按日期排序
        trendData.sort((a, b) => a.date.localeCompare(b.date))
      } else if (Array.isArray(data)) {
        // 如果已经是数组，直接使用
        trendData.push(...data)
      }

      console.log('转换后的回款趋势数据:', trendData)

      const chartDom = document.getElementById('repayment-trend-chart')
      if (chartDom && trendData.length > 0) {
        repaymentTrendChart.value = echarts.init(chartDom)
        const option = {
          tooltip: { trigger: 'axis' },
          legend: { data: ['回款金额'], top: 0 },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            top: '15%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: trendData.map((item: any) => item.date),
            axisLabel: { rotate: 45 }
          },
          yAxis: [
            { type: 'value', name: '金额', axisLabel: { formatter: '¥{value}' } }
          ],
          series: [
            {
              name: '回款金额',
              type: 'bar',
              data: trendData.map((item: any) => item.amount),
              itemStyle: { color: '#67c23a' }
            }
          ]
        }
        repaymentTrendChart.value.setOption(option)
      } else if (chartDom) {
        repaymentTrendChart.value = echarts.init(chartDom)
        const option = {
          title: {
            text: '暂无数据',
            left: 'center',
            top: 'center',
            textStyle: { color: '#999', fontSize: 14 }
          }
        }
        repaymentTrendChart.value.setOption(option)
      }
    }
  } catch (error) {
    console.error('渲染回款趋势图失败', error)
  }
}

async function renderHotProducts(products: any[]) {
  const chartDom = document.getElementById('hot-products-chart')
  if (chartDom && products.length > 0) {
    hotProductsChart.value = echarts.init(chartDom)
    const option = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: {
        left: '3%',
        right: '15%',
        bottom: '5%',
        top: '5%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        axisLabel: { formatter: '{value}' }
      },
      yAxis: {
        type: 'category',
        data: products.map((p: any) => p.productName).reverse()
      },
      series: [
        {
          name: '销量',
          type: 'bar',
          data: products.map((p: any) => p.salesCount).reverse(),
          showBackground: true,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#83bff6' },
              { offset: 1, color: '#188df0' }
            ])
          }
        }
      ]
    }
    hotProductsChart.value.setOption(option)
  } else if (chartDom) {
    hotProductsChart.value = echarts.init(chartDom)
    const option = {
      title: {
        text: '暂无数据',
        left: 'center',
        top: 'center',
        textStyle: { color: '#999', fontSize: 14 }
      }
    }
    hotProductsChart.value.setOption(option)
  }
}

async function renderCustomerCredit(creditDistribution: any) {
  const chartDom = document.getElementById('customer-credit-chart')
  if (chartDom) {
    customerCreditChart.value = echarts.init(chartDom)
    const data = [
      { value: creditDistribution.EXCELLENT || 0, name: '优秀' },
      { value: creditDistribution.GOOD || 0, name: '良好' },
      { value: creditDistribution.NORMAL || 0, name: '一般' },
      { value: creditDistribution.POOR || 0, name: '较差' },
      { value: creditDistribution.BAD || 0, name: '差' }
    ].filter(item => item.value > 0)

    const option = {
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center' },
      series: [
        {
          name: '信用等级',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: true, fontSize: 20, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: data
        }
      ]
    }
    customerCreditChart.value.setOption(option)
  }
}

async function renderDebtTop10(top10: any[]) {
  const chartDom = document.getElementById('debt-top10-chart')
  if (chartDom && top10.length > 0) {
    debtTop10Chart.value = echarts.init(chartDom)
    const option = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: top10.map((item: any) => item.farmerName),
        axisLabel: { rotate: 45 }
      },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: '¥{value}' }
      },
      series: [
        {
          name: '欠款金额',
          type: 'bar',
          data: top10.map((item: any) => item.debtAmount),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#f56c6c' },
              { offset: 1, color: '#e6a23c' }
            ])
          }
        }
      ]
    }
    debtTop10Chart.value.setOption(option)
  } else if (chartDom) {
    debtTop10Chart.value = echarts.init(chartDom)
    const option = {
      title: {
        text: '暂无数据',
        left: 'center',
        top: 'center',
        textStyle: { color: '#999', fontSize: 14 }
      }
    }
    debtTop10Chart.value.setOption(option)
  }
}

// 页面激活时重新加载数据
onActivated(() => {
  console.log('[Store Dashboard] onActivated 被触发')
  fetchDashboard()
})

onMounted(async () => {
  console.log('[Store Dashboard] onMounted 被触发')
  console.log('[Store Dashboard] onMounted 时的 userInfo:', userStore.userInfo)
  console.log('[Store Dashboard] onMounted 时的 currentStoreId:', currentStoreId.value)
  fetchDashboard()
  window.addEventListener('resize', () => {
    salesTrendChart.value?.resize()
    hotProductsChart.value?.resize()
    repaymentTrendChart.value?.resize()
    customerCreditChart.value?.resize()
    debtTop10Chart.value?.resize()
  })
})
</script>

<template>
  <div v-loading="loading" class="dashboard-container">
    <!-- 销售分析 -->
    <el-card class="analysis-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><DataLine /></el-icon>
          <span>销售分析</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in salesStats" :key="item.label">
          <div class="stat-item">
            <div class="stat-icon">
              <el-icon :size="24"><component :is="item.icon" /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 回款分析 -->
    <el-card class="analysis-card mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><Wallet /></el-icon>
          <span>回款分析</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in repaymentStats" :key="item.label">
          <div class="stat-item">
            <div class="stat-icon">
              <el-icon :size="24"><component :is="item.icon" /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 客户分析 -->
    <el-card class="analysis-card mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><User /></el-icon>
          <span>客户分析</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in customerStats" :key="item.label">
          <div class="stat-item">
            <div class="stat-icon">
              <el-icon :size="24"><component :is="item.icon" /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ item.value }}</div>
              <div class="stat-label">{{ item.label }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 图表分析 -->
    <el-row :gutter="20" class="mt-4">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>近 30 天销售额趋势</span>
            </div>
          </template>
          <div id="sales-trend-chart" style="height: 350px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><Goods /></el-icon>
              <span>热门商品排行</span>
            </div>
          </template>
          <div id="hot-products-chart" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-4">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><Wallet /></el-icon>
              <span>回款趋势分析</span>
            </div>
          </template>
          <div id="repayment-trend-chart" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><PieChart /></el-icon>
              <span>客户信用等级分布</span>
            </div>
          </template>
          <div id="customer-credit-chart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-4">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><Document /></el-icon>
              <span>欠款 TOP10 客户</span>
            </div>
          </template>
          <div id="debt-top10-chart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近订单 -->
    <el-card class="mt-4">
      <template #header>
        <div class="card-header">
          <el-icon><ShoppingCart /></el-icon>
          <span>最近订单</span>
        </div>
      </template>
      <el-table :data="recentOrders" border stripe>
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="farmerName" label="农户" />
        <el-table-column prop="totalAmount" label="金额" />
        <el-table-column prop="dueDate" label="应还日期" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === '已逾期' ? 'danger' : row.status === '待审核' ? 'warning' : 'success'">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.analysis-card {
  transition: all 0.3s;
}

.analysis-card:hover {
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 8px;
  transition: all 0.3s;
}

.stat-item:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 50%;
  margin-right: 15px;
  color: #409eff;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

.mt-4 {
  margin-top: 16px;
}
</style>

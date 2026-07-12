<script lang="ts" setup>
import { ref, onMounted, nextTick } from 'vue'
import { getAdminDashboardApi, getSystemLogsApi } from '@/common/apis/admin-dashboard'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const loading = ref(false)

// 系统资源监控
const systemMonitor = ref([
  { label: 'CPU 使用率', value: '0%', icon: 'Cpu' },
  { label: '内存使用率', value: '0%', icon: 'Coin' },
  { label: '磁盘使用率', value: '0%', icon: 'Folder' },
  { label: '在线用户', value: 0, icon: 'User' }
])

// 系统运行统计
const systemStats = ref([
  { label: '系统运行时间', value: '0 天', icon: 'Timer' },
  { label: '总用户数', value: 0, icon: 'UserFilled' },
  { label: '活跃会话', value: 0, icon: 'Connection' },
  { label: '系统消息', value: 0, icon: 'Bell' }
])

// 服务状态
const serviceStatus = ref([
  { name: 'Web 服务', status: 'running', uptime: '100%' },
  { name: '数据库', status: 'running', uptime: '100%' },
  { name: '缓存服务', status: 'running', uptime: '100%' },
  { name: '文件存储', status: 'running', uptime: '100%' }
])

const recentLogs = ref<any[]>([])
const userTrendChart = ref<any>(null)
const requestTrendChart = ref<any>(null)
const logPieChart = ref<any>(null)

async function fetchDashboard() {
  loading.value = true
  try {
    const res = await getAdminDashboardApi()
    if (res.code === 200 && res.data) {
      const data = res.data

      // 更新系统资源监控（模拟数据，实际应从后端获取）
      systemMonitor.value = [
        { label: 'CPU 使用率', value: '25%', icon: 'Cpu' },
        { label: '内存使用率', value: '45%', icon: 'Coin' },
        { label: '磁盘使用率', value: '60%', icon: 'Folder' },
        { label: '在线用户', value: data.onlineUsers || 3, icon: 'User' }
      ]

      // 更新系统运行统计
      systemStats.value = [
        { label: '系统运行时间', value: '15 天 8 小时', icon: 'Timer' },
        { label: '总用户数', value: data.totalUsers || 0, icon: 'UserFilled' },
        { label: '活跃会话', value: data.activeSessions || 5, icon: 'Connection' },
        { label: '系统消息', value: data.systemMessages || 0, icon: 'Bell' }
      ]

      // 渲染图表
      await nextTick()
      renderUserTrend(data.userTrend || [])
      renderRequestTrend()
      renderLogPie(data.logDistribution || {})
    }
  } catch (error) {
    ElMessage.error('获取仪表盘数据失败')
  } finally {
    loading.value = false
  }
}

async function fetchLogs() {
  try {
    const res = await getSystemLogsApi(1, 10)
    if (res.code === 200 && res.data) {
      recentLogs.value = res.data.records || []
    }
  } catch (error) {
    console.error('获取日志失败', error)
  }
}

async function renderUserTrend(userTrend: any[]) {
  const chartDom = document.getElementById('user-trend-chart')
  if (chartDom) {
    userTrendChart.value = echarts.init(chartDom)
    const option = {
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: userTrend.map((item: any) => item.date) || ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      },
      yAxis: {
        type: 'value',
        name: '用户数'
      },
      series: [
        {
          name: '新增用户',
          type: 'line',
          smooth: true,
          data: userTrend.map((item: any) => item.newUsers) || [5, 8, 12, 10, 15, 20, 18],
          itemStyle: { color: '#409eff' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          }
        }
      ]
    }
    userTrendChart.value.setOption(option)
  }
}

async function renderRequestTrend() {
  const chartDom = document.getElementById('request-trend-chart')
  if (chartDom) {
    requestTrendChart.value = echarts.init(chartDom)
    const option = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['请求数', '响应时间 (ms)'] },
      xAxis: {
        type: 'category',
        data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59']
      },
      yAxis: [
        { type: 'value', name: '请求数' },
        { type: 'value', name: '响应时间', min: 0, max: 1000 }
      ],
      series: [
        {
          name: '请求数',
          type: 'bar',
          data: [120, 80, 350, 580, 490, 380, 220],
          itemStyle: { color: '#409eff' }
        },
        {
          name: '响应时间 (ms)',
          type: 'line',
          yAxisIndex: 1,
          data: [120, 132, 101, 134, 90, 230, 210],
          itemStyle: { color: '#67c23a' }
        }
      ]
    }
    requestTrendChart.value.setOption(option)
  }
}

async function renderLogPie(logDistribution: any) {
  const chartDom = document.getElementById('log-pie-chart')
  if (chartDom) {
    logPieChart.value = echarts.init(chartDom)
    const data = [
      { value: logDistribution.INFO || 80, name: '信息', itemStyle: { color: '#409eff' } },
      { value: logDistribution.WARN || 10, name: '警告', itemStyle: { color: '#e6a23c' } },
      { value: logDistribution.ERROR || 5, name: '错误', itemStyle: { color: '#f56c6c' } },
      { value: logDistribution.DEBUG || 5, name: '调试', itemStyle: { color: '#909399' } }
    ].filter(item => item.value > 0)

    const option = {
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center' },
      series: [
        {
          name: '日志类型',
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
            label: { show: true, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: data
        }
      ]
    }
    logPieChart.value.setOption(option)
  }
}

onMounted(() => {
  fetchDashboard()
  fetchLogs()
  window.addEventListener('resize', () => {
    userTrendChart.value?.resize()
    requestTrendChart.value?.resize()
    logPieChart.value?.resize()
  })
})
</script>

<template>
  <div v-loading="loading" class="admin-dashboard">
    <!-- 系统资源监控 -->
    <el-card class="analysis-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><Monitor /></el-icon>
          <span>系统资源监控</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in systemMonitor" :key="item.label">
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

    <!-- 系统运行统计 -->
    <el-card class="analysis-card mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><Setting /></el-icon>
          <span>系统运行统计</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in systemStats" :key="item.label">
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

    <!-- 服务状态 -->
    <el-card class="mt-4" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon><VideoPlay /></el-icon>
          <span>服务状态</span>
        </div>
      </template>
      <el-table :data="serviceStatus" border stripe>
        <el-table-column prop="name" label="服务名称" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'running' ? 'success' : 'danger'" size="small">
              {{ row.status === 'running' ? '运行中' : '已停止' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uptime" label="可用率" />
      </el-table>
    </el-card>

    <!-- 图表分析 -->
    <el-row :gutter="20" class="mt-4">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>请求趋势（24 小时）</span>
            </div>
          </template>
          <div id="request-trend-chart" style="height: 350px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><PieChart /></el-icon>
              <span>日志类型分布</span>
            </div>
          </template>
          <div id="log-pie-chart" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-4">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><User /></el-icon>
              <span>用户增长趋势</span>
            </div>
          </template>
          <div id="user-trend-chart" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近操作日志 -->
    <el-card class="mt-4">
      <template #header>
        <div class="card-header">
          <el-icon><Document /></el-icon>
          <span>最近操作日志</span>
        </div>
      </template>
      <el-table :data="recentLogs" border style="width: 100%">
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="user" label="操作人" width="120" />
        <el-table-column prop="action" label="操作" />
        <el-table-column prop="ip" label="IP 地址" width="140" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.admin-dashboard {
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

<template>
  <div>
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            服务器信息
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="服务器名称">
              本地开发服务器
            </el-descriptions-item>
            <el-descriptions-item label="操作系统">
              Windows 10
            </el-descriptions-item>
            <el-descriptions-item label="运行时间">
              3天 4小时 12分钟
            </el-descriptions-item>
            <el-descriptions-item label="CPU 核心数">
              8
            </el-descriptions-item>
            <el-descriptions-item label="内存使用率">
              4.2 GB / 16 GB (26%)
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            应用信息
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="应用名称">
              农资店赊销管理系统
            </el-descriptions-item>
            <el-descriptions-item label="版本">
              v1.0.0
            </el-descriptions-item>
            <el-descriptions-item label="后端接口">
              http://localhost:8080
            </el-descriptions-item>
            <el-descriptions-item label="前端框架">
              Vue 3 + TypeScript
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-4">
      <el-col :span="24">
        <el-card>
          <template #header>
            实时监控（模拟）
          </template>
          <div class="chart-placeholder">
            [CPU/内存使用趋势图表占位]
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.mt-4 {
  margin-top: 16px;
}
.chart-placeholder {
  height: 300px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}
</style>

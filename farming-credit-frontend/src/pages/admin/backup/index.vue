<script lang="ts" setup>
import { ElMessage, ElMessageBox } from "element-plus"
import { ref } from "vue"

// 模拟数据
const backupList = ref([
  { fileName: "backup_20250226.sql", fileSize: "2.3 MB", createTime: "2025-02-26 03:00:00" },
  { fileName: "backup_20250225.sql", fileSize: "2.2 MB", createTime: "2025-02-25 03:00:00" }
])

const autoBackup = ref(true)
const backupCycle = ref("daily")
const keepCount = ref(7)

function createBackup() {
  ElMessage.success("开始备份，请稍后...")
  // 调用备份API
}

function downloadBackup(row: any) {
  window.open(`/api/admin/backup/download?file=${row.fileName}`)
}

function restoreBackup(row: any) {
  ElMessageBox.confirm("恢复操作将覆盖当前数据，确认继续？", "警告", {
    type: "warning"
  }).then(() => {
    ElMessage.success("恢复任务已提交")
  })
}

function deleteBackup(row: any) {
  ElMessageBox.confirm("确认删除该备份文件？", "提示", {
    type: "warning"
  }).then(() => {
    backupList.value = backupList.value.filter(b => b.fileName !== row.fileName)
    ElMessage.success("删除成功")
  })
}

function saveConfig() {
  ElMessage.success("配置已保存")
}
</script>

<template>
  <div>
    <el-card>
      <template #header>
        <span>数据备份与恢复</span>
        <el-button type="primary" size="small" @click="createBackup" style="float: right;">
          立即备份
        </el-button>
      </template>

      <el-table :data="backupList" border>
        <el-table-column prop="fileName" label="备份文件" />
        <el-table-column prop="fileSize" label="大小" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="downloadBackup(row)">
              下载
            </el-button>
            <el-button size="small" type="primary" @click="restoreBackup(row)">
              恢复
            </el-button>
            <el-button size="small" type="danger" @click="deleteBackup(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-divider />

      <el-form :inline="true">
        <el-form-item label="自动备份">
          <el-switch v-model="autoBackup" />
        </el-form-item>
        <el-form-item label="备份周期">
          <el-select v-model="backupCycle" :disabled="!autoBackup">
            <el-option label="每天" value="daily" />
            <el-option label="每周" value="weekly" />
            <el-option label="每月" value="monthly" />
          </el-select>
        </el-form-item>
        <el-form-item label="保留份数">
          <el-input-number v-model="keepCount" :min="1" :max="30" :disabled="!autoBackup" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveConfig" :disabled="!autoBackup">
            保存配置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

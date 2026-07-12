<script lang="ts" setup>
import { ref } from "vue"

const permList = ref([
  {
    id: 1,
    permissionName: "系统管理",
    permissionCode: "system",
    permissionType: "MENU",
    menuPath: "/system",
    children: [
      { id: 11, permissionName: "用户管理", permissionCode: "system:user", permissionType: "MENU", menuPath: "/system/user" },
      { id: 12, permissionName: "角色管理", permissionCode: "system:role", permissionType: "MENU", menuPath: "/system/role" }
    ]
  },
  {
    id: 2,
    permissionName: "店铺管理",
    permissionCode: "store",
    permissionType: "MENU",
    menuPath: "/store",
    children: []
  }
])

function handleAdd() {}
function handleEdit(row: any) {}
function handleDelete(row: any) {}
</script>

<template>
  <div>
    <el-button type="success" @click="handleAdd" class="mb-2">
      新增权限
    </el-button>
    <el-table :data="permList" border stripe row-key="id" default-expand-all :tree-props="{ children: 'children' }">
      <el-table-column prop="permissionName" label="权限名称" />
      <el-table-column prop="permissionCode" label="权限编码" />
      <el-table-column prop="permissionType" label="类型">
        <template #default="{ row }">
          <el-tag :type="row.permissionType === 'MENU' ? 'primary' : 'info'">
            {{ row.permissionType === 'MENU' ? '菜单' : '按钮' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="menuPath" label="路由路径" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

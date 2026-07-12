<script lang="ts" setup>
import type { ElTree } from "element-plus"
import { ref, onMounted } from "vue"
import { ElMessage } from "element-plus"

const permDialogVisible = ref(false)
const currentRole = ref<any>(null)
const permissionTree = ref([]) // 从API获取权限树
const checkedKeys = ref<number[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()
const loading = ref(false)
const permLoading = ref(false)

const roleList = ref([])

async function fetchRoleList() {
  try {
    loading.value = true
    // 调用API获取角色列表
    // 假设API返回 { code: 200, data: { records: [...] } }
    // const res = await getRoleListApi()
    // if (res.code === 200) {
    //   roleList.value = res.data.records
    // }
    // 模拟数据
    roleList.value = [
      { id: 1, roleName: "超级管理员", roleCode: "SUPER_ADMIN", description: "系统超级管理员", isSystem: 1 },
      { id: 2, roleName: "店主", roleCode: "STORE_OWNER", description: "农资店店主", isSystem: 1 },
      { id: 3, roleName: "农户", roleCode: "FARMER", description: "农户用户", isSystem: 1 }
    ]
  } catch (error: any) {
    ElMessage.error('获取角色列表失败：' + error.message)
  } finally {
    loading.value = false
  }
}

async function fetchPermissionTree() {
  try {
    // 调用API获取权限树
    // 假设API返回 { code: 200, data: [...] }
    // const res = await getPermissionTreeApi()
    // if (res.code === 200) {
    //   permissionTree.value = res.data
    // }
    // 模拟数据
    permissionTree.value = [
      {
        id: 1,
        permissionName: "用户管理",
        children: [
          { id: 2, permissionName: "用户列表" },
          { id: 3, permissionName: "添加用户" },
          { id: 4, permissionName: "编辑用户" },
          { id: 5, permissionName: "删除用户" }
        ]
      },
      {
        id: 6,
        permissionName: "角色管理",
        children: [
          { id: 7, permissionName: "角色列表" },
          { id: 8, permissionName: "添加角色" },
          { id: 9, permissionName: "编辑角色" },
          { id: 10, permissionName: "删除角色" },
          { id: 11, permissionName: "权限配置" }
        ]
      },
      {
        id: 12,
        permissionName: "权限管理",
        children: [
          { id: 13, permissionName: "权限列表" },
          { id: 14, permissionName: "添加权限" },
          { id: 15, permissionName: "编辑权限" },
          { id: 16, permissionName: "删除权限" }
        ]
      },
      {
        id: 17,
        permissionName: "系统日志",
        children: [
          { id: 18, permissionName: "操作日志" },
          { id: 19, permissionName: "登录日志" }
        ]
      }
    ]
  } catch (error: any) {
    ElMessage.error('获取权限树失败：' + error.message)
  }
}

async function fetchRolePermissions(roleId: number) {
  try {
    permLoading.value = true
    // 调用API获取角色权限
    // 假设API返回 { code: 200, data: { permissionIds: [1,2,3] } }
    // const res = await getRolePermissionsApi(roleId)
    // if (res.code === 200) {
    //   return res.data.permissionIds
    // }
    // 模拟数据
    if (roleId === 1) {
      // 系统管理员拥有所有权限
      return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
    } else if (roleId === 2) {
      // 店主可以有四个权限
      return [1, 2, 6, 7, 12, 13, 17, 18]
    } else if (roleId === 3) {
      // 农户只能有用户列表
      return [1, 2]
    } else {
      // 其他角色默认无权限
      return []
    }
  } catch (error: any) {
    ElMessage.error('获取角色权限失败：' + error.message)
    return []
  } finally {
    permLoading.value = false
  }
}

async function handlePermission(row: any) {
  currentRole.value = row
  // 获取该角色已分配的权限ID列表
  const permissionIds = await fetchRolePermissions(row.id)
  checkedKeys.value = permissionIds
  permDialogVisible.value = true
}

async function savePermission() {
  try {
    permLoading.value = true
    const halfKeys = treeRef.value?.getHalfCheckedKeys() || []
    const checkedKeys = treeRef.value?.getCheckedKeys() || []
    const allKeys = [...checkedKeys, ...halfKeys]
    // 调用API保存权限
    // const res = await saveRolePermissionsApi(currentRole.value.id, allKeys)
    // if (res.code === 200) {
    //   ElMessage.success("权限配置已保存")
    //   permDialogVisible.value = false
    // }
    console.log("保存权限", currentRole.value.id, allKeys)
    ElMessage.success("权限配置已保存")
    permDialogVisible.value = false
  } catch (error: any) {
    ElMessage.error('保存权限失败：' + error.message)
  } finally {
    permLoading.value = false
  }
}

function handleAdd() {
  // 新增角色逻辑
  ElMessage.info("新增角色功能待实现")
}

function handleEdit(row: any) {
  // 编辑角色逻辑
  ElMessage.info("编辑角色功能待实现")
}

function handleDelete(row: any) {
  // 删除角色逻辑
  ElMessage.info("删除角色功能待实现")
}

function handlePermDialogClose() {
  // 清空权限选中状态，避免不同角色之间的权限配置互相影响
  checkedKeys.value = []
  currentRole.value = null
}

onMounted(() => {
  fetchRoleList()
  fetchPermissionTree()
})
</script>

<template>
  <div>
    <el-button type="success" @click="handleAdd" class="mb-2">
      新增角色
    </el-button>
    <el-table :data="roleList" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="roleName" label="角色名称" />
      <el-table-column prop="roleCode" label="角色编码" />
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="isSystem" label="系统内置">
        <template #default="{ row }">
          {{ row.isSystem === 1 ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="handleEdit(row)" class="mr-1">
            编辑
          </el-button>
          <el-button size="small" @click="handlePermission(row)" class="mr-1">
            权限配置
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)" :disabled="row.isSystem === 1">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="permDialogVisible" title="权限配置" width="500px" @close="handlePermDialogClose">
      <el-tree
        ref="treeRef"
        :data="permissionTree"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedKeys"
        :props="{ label: 'permissionName', children: 'children' }"
        class="permission-tree"
      />
      <template #footer>
        <el-button @click="permDialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="savePermission" :loading="permLoading">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}

.mr-1 {
  margin-right: 8px;
}

.permission-tree {
  max-height: 400px;
  overflow-y: auto;
}
</style>

<script lang="ts" setup>
import { ref } from "vue"

const activeTab = ref("type")
const selectedType = ref("")

const dictTypes = ref([
  { typeCode: "PRODUCT_UNIT", typeName: "商品单位", description: "农资商品计量单位", status: 1 },
  { typeCode: "REPAYMENT_TYPE", typeName: "还款方式", description: "农户还款支付方式", status: 1 }
])

const dictItems = ref([
  { itemCode: "BAG", itemName: "袋", itemValue: "袋", sortOrder: 1 },
  { itemCode: "KG", itemName: "公斤", itemValue: "公斤", sortOrder: 2 }
])

function addDictType() {}
function editDictType(row: any) {}
function deleteDictType(row: any) {}
function addDictItem() {}
function editDictItem(row: any) {}
function deleteDictItem(row: any) {}
</script>

<template>
  <div>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="字典类型" name="type">
        <el-button type="success" @click="addDictType" class="mb-2">
          新增类型
        </el-button>
        <el-table :data="dictTypes" border>
          <el-table-column prop="typeCode" label="类型编码" />
          <el-table-column prop="typeName" label="类型名称" />
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="status" label="状态">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'">
                {{ row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row }">
              <el-button size="small" @click="editDictType(row)">
                编辑
              </el-button>
              <el-button size="small" type="danger" @click="deleteDictType(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="字典项" name="item">
        <el-select v-model="selectedType" placeholder="请选择字典类型" class="mb-2" style="width: 200px;">
          <el-option label="商品单位" value="PRODUCT_UNIT" />
          <el-option label="还款方式" value="REPAYMENT_TYPE" />
        </el-select>
        <el-button type="success" @click="addDictItem" class="ml-2">
          新增项
        </el-button>
        <el-table :data="dictItems" border class="mt-2">
          <el-table-column prop="itemCode" label="项编码" />
          <el-table-column prop="itemName" label="项名称" />
          <el-table-column prop="itemValue" label="项值" />
          <el-table-column prop="sortOrder" label="排序" />
          <el-table-column label="操作">
            <template #default="{ row }">
              <el-button size="small" @click="editDictItem(row)">
                编辑
              </el-button>
              <el-button size="small" type="danger" @click="deleteDictItem(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
.mt-2 {
  margin-top: 16px;
}
.ml-2 {
  margin-left: 8px;
}
</style>

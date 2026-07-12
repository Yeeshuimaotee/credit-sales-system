<script lang="ts" setup>
import { reactive, ref, onMounted } from 'vue'
import { InfoFilled, Warning } from '@element-plus/icons-vue'
import { getProductListApi, createProductApi, updateProductApi, deleteProductApi, getWarningStockApi } from '@/common/apis/store-product'
import { getCategoryListApi } from '@/common/apis/product-category'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'

const searchForm = reactive({
  productName: '',
  categoryId: undefined as number | undefined
})

const productList = ref<any[]>([])
const categoryList = ref<any[]>([])
const loading = ref(false)
const warningCount = ref(0)
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 分类是否被禁用
const isCategoryDisabled = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('新增商品')
const productForm = ref<any>({
  productCode: '',
  productName: '',
  categoryId: undefined,
  brand: '',
  specification: '',
  specificationUnit: '',
  customSpecificationUnit: '', // 自定义规格单位
  unit: '',
  customUnit: '', // 自定义包装单位
  costPrice: 0,
  salePrice: 0,
  stock: 0,
  minStock: 0,
  safetyStock: 0,
  description: '',
  status: 1
})

// 规格单位选项（克、千克、毫升、升等）
const specificationUnitOptions = [
  { value: 'g', label: '克 (g)' },
  { value: 'kg', label: '千克 (kg)' },
  { value: 'ml', label: '毫升 (ml)' },
  { value: 'l', label: '升 (L)' },
  { value: 'cm', label: '厘米 (cm)' },
  { value: 'm', label: '米 (m)' },
  { value: 'piece', label: '片/个' },
  { value: 'box', label: '盒' },
  { value: 'bottle', label: '瓶' },
  { value: 'bag', label: '袋' },
  { value: 'custom', label: '自定义' }
]

// 规格单位中文映射（用于显示）
const specificationUnitTextMap: Record<string, string> = {
  'g': '克',
  'kg': '千克',
  'ml': '毫升',
  'l': '升',
  'cm': '厘米',
  'm': '米',
  'piece': '片/个',
  'box': '盒',
  'bottle': '瓶',
  'bag': '袋'
}

// 获取规格单位的中文显示
const getSpecificationUnitText = (unit: string) => specificationUnitTextMap[unit] || unit

// 格式化规格：将 "1kg" 转换为 "1 千克"，如果已经包含 "/" 则直接返回
const formatSpecification = (spec: string) => {
  if (!spec) return '-'

  // 如果已经包含 "/"，说明已经是完整格式，直接返回
  if (spec.includes('/')) {
    return spec
  }

  // 尝试匹配数字 + 单位的格式，如 "500g", "1kg", "100ml" 等
  const match = spec.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/)
  if (match) {
    const value = match[1]
    const unit = match[2]
    const unitText = specificationUnitTextMap[unit] || unit
    return `${value}${unitText}`
  }

  // 其他情况直接返回原值
  return spec
}

// 处理规格单位变化
const handleSpecUnitChange = (value: string) => {
  if (value === 'custom') {
    productForm.value.customSpecificationUnit = ''
  }
}

// 处理包装单位变化
const handleUnitChange = (value: string) => {
  if (value === 'custom') {
    productForm.value.customUnit = ''
  }
}

// 处理分类变化
const handleCategoryChange = (categoryId: number) => {
  const selectedCategory = categoryList.value.find(item => item.id === categoryId)
  if (selectedCategory) {
    isCategoryDisabled.value = selectedCategory.status === 0
    // 如果分类被禁用，强制商品状态为下架
    if (isCategoryDisabled.value) {
      productForm.value.status = 0
    }
  } else {
    isCategoryDisabled.value = false
  }
}

// 包装单位选项（袋、瓶、箱等）
const unitOptions = [
  { value: '袋', label: '袋' },
  { value: '瓶', label: '瓶' },
  { value: '箱', label: '箱' },
  { value: '盒', label: '盒' },
  { value: '桶', label: '桶' },
  { value: '罐', label: '罐' },
  { value: '包', label: '包' },
  { value: '支', label: '支' },
  { value: '个', label: '个' },
  { value: '件', label: '件' },
  { value: 'custom', label: '自定义' }
]

async function fetchCategoryList() {
  try {
    const res = await getCategoryListApi()
    if (res.code === 200 && res.data) {
      categoryList.value = res.data
    }
  } catch (error) {
    console.error('获取分类列表失败', error)
  }
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getProductListApi({
      page: pagination.current,
      size: pagination.size,
      productName: searchForm.productName,
      categoryId: searchForm.categoryId
    })
    if (res.code === 200 && res.data) {
      productList.value = res.data.records || []
      pagination.total = res.data.total || 0
      // 计算库存预警数量
      calculateWarningCount()
    }
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

// 获取库存预警商品列表
async function fetchWarningStock() {
  loading.value = true
  try {
    const res = await getWarningStockApi()
    if (res.code === 200 && res.data) {
      productList.value = res.data
      pagination.total = res.data.length
      pagination.current = 1
      ElMessage.success(`共找到 ${res.data.length} 个库存不足的商品`)
    }
  } catch (error) {
    ElMessage.error('获取库存预警列表失败')
  } finally {
    loading.value = false
  }
}

// 计算库存预警数量
function calculateWarningCount() {
  warningCount.value = productList.value.filter(item => item.stock <= item.minStock).length
}

// 生成商品编码（格式：SP + 时间戳 + 3 位随机数）
function generateProductCode() {
  const timestamp = new Date().getTime().toString().slice(-8)
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return 'SP' + timestamp + random
}

function handleAdd() {
  dialogTitle.value = '新增商品'
  productForm.value = {
    productCode: generateProductCode(), // 自动生成商品编码
    productName: '',
    categoryId: undefined,
    brand: '',
    specification: '',
    specificationUnit: 'g', // 默认规格单位为克
    customSpecificationUnit: '',
    unit: '袋', // 默认包装单位为袋
    customUnit: '',
    costPrice: 0,
    salePrice: 0,
    stock: 0,
    minStock: 0,
    safetyStock: 0,
    description: '',
    status: 1
  }
  dialogVisible.value = true
}

function handleEdit(row: any) {
  dialogTitle.value = '编辑商品'

  // 保存原始数据，避免污染原数据
  const originalSpec = row.specification
  const originalUnit = row.unit

  // 解析规格：将 "1kg" 拆分为 specification="1" 和 specificationUnit="kg"
  let specValue = ''
  let specUnit = ''

  if (originalSpec) {
    // 尝试匹配数字 + 单位的格式，如 "500g", "1kg", "100ml" 等
    const match = originalSpec.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/)
    if (match) {
      specValue = match[1]  // 数值部分
      specUnit = match[2]  // 单位部分
    } else {
      // 如果没有匹配到，可能是纯数字或纯文本
      const numMatch = originalSpec.match(/^(\d+(?:\.\d+)?)$/)
      if (numMatch) {
        specValue = numMatch[1]
        specUnit = 'g' // 默认单位
      } else {
        // 纯文本，整个作为规格
        specValue = originalSpec
        specUnit = 'custom'
      }
    }
  }

  // 填充表单数据，使用深拷贝避免引用问题
  productForm.value = {
    id: row.id,
    productCode: row.productCode,
    productName: row.productName,
    categoryId: row.categoryId,
    brand: row.brand,
    specification: specValue,
    specificationUnit: specUnit,
    customSpecificationUnit: '',
    unit: originalUnit,
    customUnit: '',
    costPrice: row.costPrice,
    salePrice: row.salePrice,
    stock: row.stock,
    minStock: row.minStock,
    safetyStock: row.safetyStock,
    description: row.description,
    status: row.status
  }

  // 检查当前分类是否被禁用
  const selectedCategory = categoryList.value.find(item => item.id === row.categoryId)
  if (selectedCategory) {
    isCategoryDisabled.value = selectedCategory.status === 0
    // 如果分类被禁用，强制商品状态为下架
    if (isCategoryDisabled.value) {
      productForm.value.status = 0
    }
  } else {
    isCategoryDisabled.value = false
  }

  dialogVisible.value = true
}

// 下架对话框相关
const deleteDialogVisible = ref(false)
const deleteSubmitLoading = ref(false)
const deleteFormRef = ref<FormInstance>()

const deleteFormData = reactive({
  productCode: '',
  productName: '',
  specification: '',
  unit: '',
  stock: 0,
  salePrice: 0
})

function handleDelete(row: any) {
  Object.assign(deleteFormData, {
    id: row.id,
    productCode: row.productCode,
    productName: row.productName,
    specification: row.specification,
    unit: row.unit,
    stock: row.stock,
    salePrice: row.salePrice
  })
  deleteDialogVisible.value = false
  deleteDialogVisible.value = true
}

async function handleDeleteSubmit() {
  deleteSubmitLoading.value = true
  try {
    const res = await deleteProductApi(deleteFormData.id!)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      deleteDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    ElMessage.error('删除失败')
  } finally {
    deleteSubmitLoading.value = false
  }
}

function handleDeleteDialogClose() {
  deleteFormRef.value?.resetFields()
}

async function handleSubmit() {
  try {
    // 处理自定义规格单位
    const submitData = { ...productForm.value }
    if (submitData.specificationUnit === 'custom' && submitData.customSpecificationUnit) {
      submitData.specificationUnit = submitData.customSpecificationUnit
    }
    // 处理自定义包装单位
    if (submitData.unit === 'custom' && submitData.customUnit) {
      submitData.unit = submitData.customUnit
    }

    // 合并规格数值和单位
    if (submitData.specification && submitData.specificationUnit) {
      submitData.specification = `${submitData.specification}${submitData.specificationUnit}`
      delete submitData.specificationUnit
      delete submitData.customSpecificationUnit
      delete submitData.customUnit
    }

    let res
    if (submitData.id) {
      res = await updateProductApi(submitData.id, submitData)
    } else {
      res = await createProductApi(submitData)
    }

    if (res.code === 200) {
      ElMessage.success(submitData.id ? '更新成功' : '创建成功')
      dialogVisible.value = false
      // 强制刷新商品列表，确保获取最新数据
      await fetchData()
    }
  } catch (error) {
    ElMessage.error(productForm.value.id ? '更新失败' : '创建失败')
  }
}

onMounted(() => {
  fetchCategoryList()
  fetchData()
})
</script>

<template>
  <div class="product-list-container" v-loading="loading">
    <el-row :gutter="10" class="mb-2">
      <el-col :span="6">
        <el-input v-model="searchForm.productName" placeholder="商品名称" clearable />
      </el-col>
      <el-col :span="6">
        <el-select v-model="searchForm.categoryId" placeholder="商品分类" clearable>
          <el-option
            v-for="item in categoryList"
            :key="item.id"
            :label="item.categoryName"
            :value="item.id"
          />
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-button type="primary" @click="fetchData">
          查询
        </el-button>
      </el-col>
      <el-col :span="2">
        <el-button type="success" @click="handleAdd">
          新增商品
        </el-button>
      </el-col>
      <el-col :span="2">
        <el-button type="warning" @click="fetchWarningStock">
          库存预警
        </el-button>
      </el-col>
    </el-row>

    <!-- 库存预警提示 -->
    <el-alert
      v-if="warningCount > 0"
      :title="`当前有 ${warningCount} 个商品库存不足，请及时补货`"
      type="warning"
      :closable="false"
      show-icon
      class="mb-2"
    />


    <el-table :data="productList" border stripe class="full-width-table">
      <el-table-column prop="productCode" label="商品编码" width="130" />
      <el-table-column prop="productName" label="商品名称" min-width="150" />
      <el-table-column prop="categoryName" label="分类" width="100" />
      <el-table-column label="规格" width="120">
        <template #default="{ row }">
          <template v-if="row.specification">
            <template v-if="row.specification.includes('/')">
              {{ row.specification }}
            </template>
            <template v-else-if="row.unit">
              {{ formatSpecification(row.specification) }}/{{ row.unit }}
            </template>
            <template v-else>
              {{ formatSpecification(row.specification) }}
            </template>
          </template>
          <template v-else>
            -
          </template>
        </template>
      </el-table-column>
      <el-table-column prop="salePrice" label="售价" width="90">
        <template #default="{ row }">
          ¥{{ row.salePrice?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="80" />
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="stockStatus" label="库存状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.stock <= row.minStock ? 'danger' : 'success'">
            {{ row.stock <= row.minStock ? '低于预警' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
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

    <el-pagination
      v-model:current-page="pagination.current"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      @size-change="fetchData"
      @current-change="fetchData"
      layout="total, sizes, prev, pager, next"
      class="mt-2"
    />

    <!-- 新增/编辑商品对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form :model="productForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品编码">
              <el-input v-model="productForm.productCode" :disabled="true" />
              <div style="font-size: 12px; color: #999; margin-top: 5px;">
                <el-icon><InfoFilled /></el-icon> 商品编码由系统自动生成，无需手动输入
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称" required>
              <el-input v-model="productForm.productName" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品分类" required>
              <el-select v-model="productForm.categoryId" placeholder="请选择分类" @change="handleCategoryChange">
                <el-option
                  v-for="item in categoryList"
                  :key="item.id"
                  :label="item.categoryName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌">
              <el-input v-model="productForm.brand" placeholder="请输入品牌" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格" required>
              <div style="display: flex; gap: 10px;">
                <el-input
                  v-model="productForm.specification"
                  type="number"
                  placeholder="请输入数值"
                  style="flex: 1.5;"
                />
                <el-select
                  v-model="productForm.specificationUnit"
                  placeholder="选择单位"
                  style="flex: 1;"
                  @change="handleSpecUnitChange"
                >
                  <el-option
                    v-for="item in specificationUnitOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </div>
              <el-input
                v-if="productForm.specificationUnit === 'custom'"
                v-model="productForm.customSpecificationUnit"
                placeholder="请输入自定义单位"
                style="margin-top: 10px;"
              />
              <div style="font-size: 12px; color: #999; margin-top: 5px;">
                例：500 + 克 (g) = 500g
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" required>
              <el-select v-model="productForm.unit" placeholder="请选择包装单位" style="width: 100%" @change="handleUnitChange">
                <el-option
                  v-for="item in unitOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <el-input
                v-if="productForm.unit === 'custom'"
                v-model="productForm.customUnit"
                placeholder="请输入自定义单位"
                style="margin-top: 10px;"
              />
              <div style="font-size: 12px; color: #999; margin-top: 5px;">
                商品的包装/销售单位
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成本价" required>
              <el-input-number v-model="productForm.costPrice" :precision="2" :step="0.1" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售价" required>
              <el-input-number v-model="productForm.salePrice" :precision="2" :step="0.1" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存数量" required>
              <el-input-number v-model="productForm.stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最低库存">
              <el-input-number v-model="productForm.minStock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="商品描述">
              <el-input v-model="productForm.description" type="textarea" :rows="3" placeholder="请输入商品描述（可选）" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品状态">
              <el-switch
                v-model="productForm.status"
                :active-value="1"
                :inactive-value="0"
                active-text="上架"
                inactive-text="下架"
                :disabled="isCategoryDisabled"
              />
              <div v-if="isCategoryDisabled" style="font-size: 12px; color: #999; margin-top: 5px;">
                当前分类已被禁用，无法上架商品
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 删除商品对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="删除商品"
      width="600px"
      @close="handleDeleteDialogClose"
    >
      <el-form ref="deleteFormRef" :model="deleteFormData" label-width="100px">
        <el-form-item label="商品编码">
          <div class="form-display">{{ deleteFormData.productCode }}</div>
        </el-form-item>
        <el-form-item label="商品名称">
          <div class="form-display">{{ deleteFormData.productName }}</div>
        </el-form-item>
        <el-form-item label="规格">
          <div class="form-display">{{ deleteFormData.specification }}/{{ deleteFormData.unit }}</div>
        </el-form-item>
        <el-form-item label="库存">
          <div class="form-display">{{ deleteFormData.stock }}</div>
        </el-form-item>
        <el-form-item label="售价">
          <div class="form-display">¥{{ deleteFormData.salePrice?.toFixed(2) }}</div>
        </el-form-item>
        <el-form-item>
          <div class="delete-warning">
            <el-icon class="warning-icon"><Warning /></el-icon>
            <span>确定要删除该商品吗？</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="handleDeleteSubmit" :loading="deleteSubmitLoading">
          确定删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.mb-2 {
  margin-bottom: 16px;
}
.mt-2 {
  margin-top: 16px;
}
.product-list-container {
  padding: 20px;
}
.full-width-table {
  width: 100%;
}
.full-width-table :deep(.el-table__inner-wrapper) {
  width: 100%;
}

.form-display {
  padding: 0 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #ffffff;
  color: #303133;
  height: 32px;
  line-height: 32px;
  display: flex;
  align-items: center;
  font-size: 14px;
  box-sizing: border-box;
}

.delete-warning {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #fef0f0;
  border: 1px solid #fde2e2;
  border-radius: 4px;
  margin-top: 12px;
}

.warning-icon {
  color: #f56c6c;
  margin-right: 8px;
  font-size: 16px;
}
</style>

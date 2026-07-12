<template>
  <div class="category-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商品分类管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增分类
          </el-button>
        </div>
      </template>

      <el-table :data="categoryList" border stripe>
        <el-table-column prop="categoryName" label="分类名称" min-width="200" />
        <el-table-column prop="categoryCode" label="分类编码" width="150" />
        <el-table-column prop="sortOrder" label="排序" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="formData.categoryName" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码" prop="categoryCode">
          <el-input v-model="formData.categoryCode" placeholder="请输入分类编码（如：FH-化肥）" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" />
          <div class="form-tip">数字越小越靠前</div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 删除对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="删除分类"
      width="600px"
      @close="handleDeleteDialogClose"
    >
      <el-form ref="deleteFormRef" :model="deleteFormData" label-width="100px">
        <el-form-item label="分类名称">
          <div class="form-display">{{ deleteFormData.categoryName }}</div>
        </el-form-item>
        <el-form-item label="分类编码">
          <div class="form-display">{{ deleteFormData.categoryCode }}</div>
        </el-form-item>
        <el-form-item label="商品数量">
          <div class="form-display">{{ deleteFormData.productCount }}</div>
        </el-form-item>
        <el-form-item label="描述">
          <div class="form-display">{{ deleteFormData.description || '-' }}</div>
        </el-form-item>
        <el-form-item v-if="deleteFormData.productCount > 0">
          <div class="delete-warning">
            <el-icon class="warning-icon"><Warning /></el-icon>
            <span>该分类下有{{ deleteFormData.productCount }}个商品，请先将商品下架后再删除分类！</span>
          </div>
          <el-table :data="deleteFormData.products" border style="margin-top: 10px">
            <el-table-column prop="productName" label="商品名称" min-width="200" />
            <el-table-column prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '上架' : '下架' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center">
              <template #default="{ row }">
                <el-button type="danger" link size="small" @click="handleDeleteProduct(row.id, row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <el-form-item v-else>
          <div class="delete-warning">
            <el-icon class="warning-icon"><Warning /></el-icon>
            <span>确定要删除该分类吗？</span>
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

    <!-- 删除商品对话框 -->
    <el-dialog
      v-model="deleteProductDialogVisible"
      title="删除商品"
      width="600px"
      @close="handleDeleteProductDialogClose"
    >
      <el-form ref="deleteProductFormRef" :model="deleteProductFormData" label-width="100px">
        <el-form-item label="商品名称">
          <div class="form-display">{{ deleteProductFormData.productName }}</div>
        </el-form-item>
        <el-form-item label="规格">
          <div class="form-display">{{ deleteProductFormData.specification }}/{{ deleteProductFormData.unit }}</div>
        </el-form-item>
        <el-form-item label="库存">
          <div class="form-display">{{ deleteProductFormData.stock }}</div>
        </el-form-item>
        <el-form-item>
          <div class="delete-warning">
            <el-icon class="warning-icon"><Warning /></el-icon>
            <span>确定要删除该商品吗？</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deleteProductDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="handleDeleteProductSubmit" :loading="deleteProductSubmitLoading">
          确定删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { getCategoryListApi, createCategoryApi, updateCategoryApi, deleteCategoryApi, getCategoryProductCountApi, getCategoryProductsApi } from '@/common/apis/product-category'
import { deleteProductApi } from '@/common/apis/store-product'

interface Category {
  id?: number
  categoryName: string
  categoryCode: string
  description?: string
  sortOrder: number
  status: number
}

const categoryList = ref<Category[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const submitLoading = ref(false)
const formRef = ref<FormInstance>()

const deleteDialogVisible = ref(false)
const deleteSubmitLoading = ref(false)
const deleteFormRef = ref<FormInstance>()

const formData = reactive<Category>({
  categoryName: '',
  categoryCode: '',
  description: '',
  sortOrder: 0,
  status: 1
})

const deleteFormData = reactive<Category & { productCount: number, products: Array<{id: number, productName: string, status: number}> }>({
  categoryName: '',
  categoryCode: '',
  description: '',
  sortOrder: 0,
  status: 1,
  productCount: 0,
  products: []
})

const formRules: FormRules = {
  categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '请输入分类编码', trigger: 'blur' }],
  sortOrder: [{ required: true, message: '请输入排序值', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

async function fetchCategoryList() {
  try {
    const res = await getCategoryListApi()
    if (res.code === 200 && res.data) {
      categoryList.value = res.data
    }
  } catch (error) {
    ElMessage.error('获取分类列表失败')
  }
}

function handleAdd() {
  dialogTitle.value = '新增分类'
  formData.sortOrder = 0
  formData.status = 1
  dialogVisible.value = true
}

function handleEdit(row: Category) {
  dialogTitle.value = '编辑分类'
  Object.assign(formData, row)
  dialogVisible.value = true
}

async function handleDelete(row: Category) {
  Object.assign(deleteFormData, row)
  try {
    // 获取分类下的商品数量
    const countRes = await getCategoryProductCountApi(row.id!)
    if (countRes.code === 200 && countRes.data !== undefined) {
      deleteFormData.productCount = countRes.data
    } else {
      deleteFormData.productCount = 0
    }

    // 获取分类下的商品列表
    if (deleteFormData.productCount > 0) {
      const productsRes = await getCategoryProductsApi(row.id!)
      if (productsRes.code === 200 && productsRes.data) {
        deleteFormData.products = productsRes.data
      } else {
        deleteFormData.products = []
      }
    } else {
      deleteFormData.products = []
    }
  } catch (error) {
    ElMessage.error('获取商品信息失败')
    deleteFormData.productCount = 0
    deleteFormData.products = []
  }
  deleteDialogVisible.value = true
}

// 删除商品对话框相关
const deleteProductDialogVisible = ref(false)
const deleteProductSubmitLoading = ref(false)
const deleteProductFormRef = ref<FormInstance>()

const deleteProductFormData = reactive({
  id: 0,
  productName: '',
  specification: '',
  unit: '',
  stock: 0
})

function handleDeleteProduct(productId: number, product: any) {
  Object.assign(deleteProductFormData, {
    id: productId,
    productName: product.productName,
    specification: product.specification,
    unit: product.unit,
    stock: product.stock
  })
  deleteProductDialogVisible.value = true
}

async function handleDeleteProductSubmit() {
  deleteProductSubmitLoading.value = true
  try {
    const res = await deleteProductApi(deleteProductFormData.id!)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      deleteProductDialogVisible.value = false
      // 重新获取分类下的商品信息
      await handleDelete(deleteFormData)
    }
  } catch (error) {
    ElMessage.error('删除失败')
  } finally {
    deleteProductSubmitLoading.value = false
  }
}

function handleDeleteProductDialogClose() {
  deleteProductFormRef.value?.resetFields()
}

async function handleDeleteSubmit() {
  deleteSubmitLoading.value = true
  try {
    const res = await deleteCategoryApi(deleteFormData.id!)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      deleteDialogVisible.value = false
      fetchCategoryList()
    }
  } catch (error) {
    ElMessage.error('删除失败，该分类下可能存在商品')
  } finally {
    deleteSubmitLoading.value = false
  }
}

function handleDeleteDialogClose() {
  deleteFormRef.value?.resetFields()
}

async function handleSubmit() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      // 确保数据包含parentId和icon字段，以符合后端要求
      const submitData = {
        ...formData,
        parentId: null, // 默认为顶级分类
        icon: '' // 默认为空
      }

      if (formData.id) {
        await updateCategoryApi(formData.id, submitData)
        ElMessage.success('更新成功')
      } else {
        await createCategoryApi(submitData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchCategoryList()
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      submitLoading.value = false
    }
  })
}

function handleDialogClose() {
  formRef.value?.resetFields()
}

onMounted(() => {
  fetchCategoryList()
})
</script>

<style scoped>
.category-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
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

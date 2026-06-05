<template>
  <div class="import-preview-page">
    <div class="page-header">
      <h2>批量导入</h2>
    </div>

    <el-card>
      <el-upload
        ref="uploadRef"
        drag
        :auto-upload="false"
        :on-change="handleFileChange"
        :accept="'.csv,.json'"
        :limit="1"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 CSV、JSON 格式文件
          </div>
        </template>
      </el-upload>
    </el-card>

    <template v-if="preview">
      <el-card style="margin-top: 16px">
        <template #header>
          <div class="preview-header">
            <span>导入预览</span>
            <el-button-group>
              <el-button @click="resetImport">重置</el-button>
              <el-button type="primary" :disabled="preview.invalidRows > 0" @click="executeImport">
                确认导入
              </el-button>
            </el-button-group>
          </div>
        </template>
        <ImportPreviewTable
          :preview="preview"
          :target-fields="targetFields"
          @mapping-change="handleMappingChange"
        />
      </el-card>
    </template>

    <el-card style="margin-top: 16px">
      <template #header>
        <span>导入历史</span>
      </template>
      <el-table :data="importHistory" max-height="300">
        <el-table-column prop="fileName" label="文件名" />
        <el-table-column prop="entityType" label="类型" width="120" />
        <el-table-column prop="totalRows" label="总行数" width="100" />
        <el-table-column prop="validRows" label="有效行数" width="100" />
        <el-table-column prop="importTime" label="导入时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import ImportPreviewTable from '@/components/common/ImportPreviewTable.vue'
import type { ImportPreview, FieldMapping } from '@/types'
import Papa from 'papaparse'

const uploadRef = ref()
const preview = ref<ImportPreview | null>(null)

const targetFields = [
  { label: '志愿者编号', value: 'volunteerNo' },
  { label: '姓名', value: 'realName' },
  { label: '电话', value: 'phone' },
  { label: '邮箱', value: 'email' },
  { label: '性别', value: 'gender' },
  { label: '所属组织', value: 'organization' },
  { label: '技能标签', value: 'skillIds' },
  { label: '备注', value: 'remark' },
]

const importHistory = ref([
  {
    fileName: 'volunteers-2024-01.csv',
    entityType: '志愿者',
    totalRows: 50,
    validRows: 48,
    importTime: '2024-01-15 10:30:00',
    status: 'success',
  },
  {
    fileName: 'positions-2024-01.json',
    entityType: '岗位',
    totalRows: 20,
    validRows: 20,
    importTime: '2024-01-14 14:20:00',
    status: 'success',
  },
])

function handleFileChange(file: { raw: File; name: string }) {
  const fileName = file.name
  const fileType = fileName.endsWith('.csv') ? 'csv' : 'json'

  if (fileType === 'csv') {
    parseCSV(file.raw, fileName)
  } else {
    parseJSON(file.raw, fileName)
  }
}

function parseCSV(file: File, fileName: string) {
  Papa.parse(file, {
    header: true,
    complete: (results) => {
      const data = results.data as Record<string, unknown>[]
      buildPreview(data, fileName, 'csv')
    },
  })
}

function parseJSON(file: File, fileName: string) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string)
      buildPreview(Array.isArray(data) ? data : [data], fileName, 'json')
    } catch {
      ElMessage.error('JSON 解析失败')
    }
  }
  reader.readAsText(file)
}

function buildPreview(data: Record<string, unknown>[], fileName: string, fileType: 'csv' | 'json') {
  const fields = data.length > 0 ? Object.keys(data[0]) : []

  const fieldMappings: FieldMapping[] = fields.map((field) => {
    const targetField = targetFields.find(
      (t) => t.label === field || t.value === field
    )
    return {
      sourceField: field,
      targetField: targetField?.value || '',
      isRequired: ['realName', 'phone'].includes(targetField?.value || ''),
      isValid: !!targetField,
    }
  })

  const errors = data
    .map((row, index) => {
      const rowErrors: { row: number; field: string; value: unknown; message: string; code: string }[] = []
      if (!row.realName && !row['姓名']) {
        rowErrors.push({
          row: index + 1,
          field: 'realName',
          value: '',
          message: '姓名不能为空',
          code: 'REQUIRED',
        })
      }
      if (!row.phone && !row['电话']) {
        rowErrors.push({
          row: index + 1,
          field: 'phone',
          value: '',
          message: '电话不能为空',
          code: 'REQUIRED',
        })
      }
      return rowErrors
    })
    .flat()

  preview.value = {
    id: crypto.randomUUID(),
    fileName,
    fileType,
    entityType: 'volunteer',
    totalRows: data.length,
    validRows: data.length - new Set(errors.map((e) => e.row)).size,
    invalidRows: new Set(errors.map((e) => e.row)).size,
    fieldMappings,
    previewData: data.slice(0, 20),
    errors,
    warnings: [],
    importTime: new Date().toISOString(),
  }
}

function handleMappingChange(mappings: FieldMapping[]) {
  if (preview.value) {
    preview.value.fieldMappings = mappings
  }
}

function resetImport() {
  preview.value = null
  uploadRef.value?.clearFiles()
}

async function executeImport() {
  if (!preview.value) return

  ElMessage.success(`成功导入 ${preview.value.validRows} 条数据`)
  importHistory.value.unshift({
    fileName: preview.value.fileName,
    entityType: '志愿者',
    totalRows: preview.value.totalRows,
    validRows: preview.value.validRows,
    importTime: new Date().toLocaleString(),
    status: 'success',
  })
  resetImport()
}
</script>

<style lang="scss" scoped>
.import-preview-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;

  h2 {
    margin: 0;
    font-size: 20px;
  }
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

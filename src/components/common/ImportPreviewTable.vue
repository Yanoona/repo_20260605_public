<template>
  <div class="import-preview-table">
    <div class="preview-header">
      <div class="file-info">
        <el-icon><Document /></el-icon>
        <span>{{ fileName }}</span>
        <el-tag size="small">{{ fileType }}</el-tag>
      </div>
      <div class="stats">
        <span>总计: {{ totalRows }} 行</span>
        <span class="valid">有效: {{ validRows }} 行</span>
        <span class="invalid">无效: {{ invalidRows }} 行</span>
      </div>
    </div>

    <div class="field-mapping">
      <h4>字段映射</h4>
      <el-table :data="fieldMappings" size="small" max-height="200">
        <el-table-column prop="sourceField" label="源字段" />
        <el-table-column prop="targetField" label="目标字段">
          <template #default="{ row }">
            <el-select v-model="row.targetField" size="small" @change="handleMappingChange">
              <el-option
                v-for="field in targetFields"
                :key="field.value"
                :label="field.label"
                :value="field.value"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="必填">
          <template #default="{ row }">
            <el-icon v-if="row.isRequired" color="#67c23a"><CircleCheck /></el-icon>
            <el-icon v-else color="#c0c4cc"><Close /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="{ row }">
            <el-tag :type="row.isValid ? 'success' : 'danger'" size="small">
              {{ row.isValid ? '有效' : '无效' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="preview-data">
      <h4>数据预览</h4>
      <el-table :data="previewData" size="small" max-height="300" border>
        <el-table-column type="index" width="50" />
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          min-width="120"
        >
          <template #default="{ row, $index }">
            <span :class="{ error: hasError($index, col.prop) }">
              {{ row[col.prop] }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-if="errors.length > 0" class="error-list">
      <h4>错误信息 ({{ errors.length }})</h4>
      <el-scrollbar max-height="150">
        <div v-for="error in errors.slice(0, 20)" :key="`${error.row}-${error.field}`" class="error-item">
          <el-tag type="danger" size="small">行 {{ error.row }}</el-tag>
          <span class="error-field">{{ error.field }}</span>
          <span class="error-message">{{ error.message }}</span>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document, CircleCheck, Close } from '@element-plus/icons-vue'
import type { ImportPreview, FieldMapping } from '@/types'

interface Props {
  preview: ImportPreview
  targetFields: { label: string; value: string }[]
}

interface Emits {
  (e: 'mapping-change', mappings: FieldMapping[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const fileName = computed(() => props.preview.fileName)
const fileType = computed(() => props.preview.fileType.toUpperCase())
const totalRows = computed(() => props.preview.totalRows)
const validRows = computed(() => props.preview.validRows)
const invalidRows = computed(() => props.preview.invalidRows)
const fieldMappings = computed(() => props.preview.fieldMappings)
const previewData = computed(() => props.preview.previewData)
const errors = computed(() => props.preview.errors)

const columns = computed(() => {
  if (previewData.value.length === 0) return []
  const keys = Object.keys(previewData.value[0])
  return keys.map((key) => ({ prop: key, label: key }))
})

function handleMappingChange() {
  emit('mapping-change', fieldMappings.value)
}

function hasError(row: number, field: string): boolean {
  return errors.value.some((e) => e.row === row && e.field === field)
}
</script>

<style lang="scss" scoped>
.import-preview-table {
  padding: 16px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats {
  display: flex;
  gap: 16px;
  font-size: 14px;

  .valid {
    color: #67c23a;
  }

  .invalid {
    color: #f56c6c;
  }
}

.field-mapping,
.preview-data,
.error-list {
  margin-bottom: 20px;

  h4 {
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: 600;
  }
}

.error-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
}

.error-field {
  color: #909399;
}

.error-message {
  color: #f56c6c;
}

.error {
  color: #f56c6c;
  text-decoration: line-through;
}
</style>

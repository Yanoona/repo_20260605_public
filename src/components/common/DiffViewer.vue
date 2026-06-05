<template>
  <div class="diff-viewer">
    <div class="diff-header">
      <div class="diff-title">
        <span class="old-label">原始数据</span>
        <span class="arrow">→</span>
        <span class="new-label">修改后</span>
      </div>
    </div>
    <div class="diff-content">
      <div v-for="diff in diffs" :key="diff.field" class="diff-row" :class="diff.type">
        <div class="field-name">{{ diff.field }}</div>
        <div class="old-value">
          <span v-if="diff.type === 'added'" class="placeholder">-</span>
          <span v-else :class="{ deleted: diff.type === 'removed' }">{{ diff.oldValue }}</span>
        </div>
        <div class="new-value">
          <span v-if="diff.type === 'removed'" class="placeholder">-</span>
          <span v-else :class="{ added: diff.type === 'added' }">{{ diff.newValue }}</span>
        </div>
      </div>
    </div>
    <div class="diff-summary">
      <span>共 {{ diffs.length }} 个字段变更</span>
      <span class="added">新增: {{ addedCount }}</span>
      <span class="modified">修改: {{ modifiedCount }}</span>
      <span class="removed">删除: {{ removedCount }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Diff {
  field: string
  oldValue: string
  newValue: string
  type: 'added' | 'modified' | 'removed' | 'unchanged'
}

interface Props {
  oldData: Record<string, unknown>
  newData: Record<string, unknown>
  fieldLabels?: Record<string, string>
}

const props = defineProps<Props>()

const diffs = computed(() => {
  const result: Diff[] = []
  const allKeys = new Set([...Object.keys(props.oldData), ...Object.keys(props.newData)])

  for (const key of allKeys) {
    const oldValue = props.oldData[key]
    const newValue = props.newData[key]
    const oldStr = oldValue === undefined || oldValue === null ? '' : String(oldValue)
    const newStr = newValue === undefined || newValue === null ? '' : String(newValue)

    let type: Diff['type'] = 'unchanged'
    if (oldValue === undefined || oldValue === null) {
      type = 'added'
    } else if (newValue === undefined || newValue === null) {
      type = 'removed'
    } else if (oldStr !== newStr) {
      type = 'modified'
    }

    result.push({
      field: props.fieldLabels?.[key] || key,
      oldValue: oldStr,
      newValue: newStr,
      type,
    })
  }

  return result.filter((d) => d.type !== 'unchanged')
})

const addedCount = computed(() => diffs.value.filter((d) => d.type === 'added').length)
const modifiedCount = computed(() => diffs.value.filter((d) => d.type === 'modified').length)
const removedCount = computed(() => diffs.value.filter((d) => d.type === 'removed').length)
</script>

<style lang="scss" scoped>
.diff-viewer {
  padding: 16px;
}

.diff-header {
  margin-bottom: 16px;
}

.diff-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  font-weight: 600;
}

.old-label {
  color: #f56c6c;
}

.new-label {
  color: #67c23a;
}

.arrow {
  color: #909399;
}

.diff-content {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.diff-row {
  display: grid;
  grid-template-columns: 150px 1fr 1fr;
  border-bottom: 1px solid #e4e7ed;

  &:last-child {
    border-bottom: none;
  }

  &.added {
    background: #f0f9eb;
  }

  &.removed {
    background: #fef0f0;
  }

  &.modified {
    background: #fdf6ec;
  }
}

.field-name {
  padding: 8px 12px;
  background: #f5f7fa;
  font-weight: 500;
  border-right: 1px solid #e4e7ed;
}

.old-value,
.new-value {
  padding: 8px 12px;
  font-family: monospace;
  font-size: 13px;
}

.old-value {
  border-right: 1px solid #e4e7ed;
}

.placeholder {
  color: #c0c4cc;
}

.deleted {
  background: #fef0f0;
  text-decoration: line-through;
  color: #f56c6c;
}

.added {
  background: #f0f9eb;
  color: #67c23a;
}

.diff-summary {
  display: flex;
  gap: 16px;
  margin-top: 12px;
  font-size: 13px;
  color: #909399;

  .added {
    color: #67c23a;
  }

  .modified {
    color: #e6a23c;
  }

  .removed {
    color: #f56c6c;
  }
}
</style>

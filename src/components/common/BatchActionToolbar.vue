<template>
  <div class="batch-action-toolbar">
    <div class="selection-info">
      <el-checkbox
        :indeterminate="isIndeterminate"
        :model-value="isAllSelected"
        @change="handleSelectAll"
      />
      <span class="count">已选 {{ selectedCount }} 项</span>
    </div>
    <div class="action-buttons">
      <el-button
        v-for="action in actions"
        :key="action.key"
        :type="action.type || 'default'"
        :icon="action.icon"
        :disabled="selectedCount === 0 && !action.alwaysEnabled"
        size="small"
        @click="handleAction(action)"
      >
        {{ action.label }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'

interface BatchAction {
  key: string
  label: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  icon?: Component
  alwaysEnabled?: boolean
  confirm?: string
}

interface Props {
  actions: BatchAction[]
  selectedCount: number
  totalCount: number
}

interface Emits {
  (e: 'action', action: string): void
  (e: 'select-all', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isAllSelected = computed(() => props.selectedCount === props.totalCount && props.totalCount > 0)
const isIndeterminate = computed(
  () => props.selectedCount > 0 && props.selectedCount < props.totalCount
)

function handleSelectAll(value: boolean) {
  emit('select-all', value)
}

async function handleAction(action: BatchAction) {
  if (action.confirm) {
    const { ElMessageBox } = await import('element-plus')
    try {
      await ElMessageBox.confirm(action.confirm, '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
      emit('action', action.key)
    } catch {
      // User cancelled
    }
  } else {
    emit('action', action.key)
  }
}
</script>

<style lang="scss" scoped>
.batch-action-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 16px;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 8px;

  .count {
    font-size: 14px;
    color: #606266;
  }
}

.action-buttons {
  display: flex;
  gap: 8px;
}
</style>

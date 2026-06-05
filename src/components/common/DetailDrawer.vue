<template>
  <el-drawer
    v-model="visible"
    :title="title"
    :size="size"
    :direction="direction"
    :before-close="handleBeforeClose"
  >
    <template #header>
      <div class="drawer-header">
        <span class="title">{{ title }}</span>
        <div class="header-actions">
          <el-button v-if="showEdit" :icon="Edit" size="small" @click="handleEdit">
            编辑
          </el-button>
          <el-button v-if="showRefresh" :icon="Refresh" size="small" @click="handleRefresh">
            刷新
          </el-button>
        </div>
      </div>
    </template>

    <div class="drawer-content">
      <el-tabs v-if="tabs.length > 0" v-model="activeTab">
        <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="tab.label" :name="tab.key">
          <slot :name="tab.key" :data="data" />
        </el-tab-pane>
      </el-tabs>
      <slot v-else :data="data" />
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button v-if="showSave" type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Edit, Refresh } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

interface Tab {
  key: string
  label: string
}

interface Props {
  modelValue: boolean
  title: string
  data?: unknown
  size?: string
  direction?: 'rtl' | 'ltr' | 'ttb' | 'btt'
  tabs?: Tab[]
  showEdit?: boolean
  showRefresh?: boolean
  showSave?: boolean
  hasUnsavedChanges?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'edit'): void
  (e: 'refresh'): void
  (e: 'save'): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  size: '50%',
  direction: 'rtl',
  tabs: () => [],
  showEdit: false,
  showRefresh: false,
  showSave: false,
  hasUnsavedChanges: false,
})

const emit = defineEmits<Emits>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const activeTab = ref(props.tabs[0]?.key || '')

watch(
  () => props.tabs,
  (tabs) => {
    if (tabs.length > 0 && !activeTab.value) {
      activeTab.value = tabs[0].key
    }
  }
)

async function handleBeforeClose(done: () => void) {
  if (props.hasUnsavedChanges) {
    try {
      await ElMessageBox.confirm('有未保存的更改，确定要关闭吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
      done()
    } catch {
      // User cancelled
    }
  } else {
    done()
  }
}

function handleEdit() {
  emit('edit')
}

function handleRefresh() {
  emit('refresh')
}

function handleSave() {
  emit('save')
}

function handleCancel() {
  visible.value = false
  emit('cancel')
}
</script>

<style lang="scss" scoped>
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  .title {
    font-size: 18px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 8px;
  }
}

.drawer-content {
  padding: 0 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

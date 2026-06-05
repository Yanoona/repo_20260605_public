<template>
  <el-dialog
    v-model="visible"
    title="快捷键帮助"
    width="500px"
    class="shortcut-help-dialog"
  >
    <div class="shortcut-groups">
      <div v-for="group in shortcutGroups" :key="group.label" class="shortcut-group">
        <div class="group-label">{{ group.label }}</div>
        <div class="shortcut-list">
          <div v-for="shortcut in group.shortcuts" :key="shortcut.key" class="shortcut-item">
            <span class="shortcut-keys">
              <kbd v-for="(key, index) in shortcut.keys" :key="index">{{ key }}</kbd>
            </span>
            <span class="shortcut-desc">{{ shortcut.description }}</span>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores'

interface Shortcut {
  key: string
  keys: string[]
  description: string
}

interface ShortcutGroup {
  label: string
  shortcuts: Shortcut[]
}

const appStore = useAppStore()

const visible = computed({
  get: () => appStore.shortcutHelpVisible,
  set: (val) => (val ? appStore.showShortcutHelp() : appStore.hideShortcutHelp()),
})

const shortcutGroups: ShortcutGroup[] = [
  {
    label: '全局快捷键',
    shortcuts: [
      { key: 'command-palette', keys: ['Ctrl', 'K'], description: '打开命令面板' },
      { key: 'shortcut-help', keys: ['?'], description: '显示快捷键帮助' },
      { key: 'search', keys: ['Ctrl', 'F'], description: '全局搜索' },
      { key: 'export', keys: ['Ctrl', 'E'], description: '导出数据' },
    ],
  },
  {
    label: '导航快捷键',
    shortcuts: [
      { key: 'nav-1', keys: ['Ctrl', '1'], description: '志愿者档案' },
      { key: 'nav-2', keys: ['Ctrl', '2'], description: '岗位匹配' },
      { key: 'nav-3', keys: ['Ctrl', '3'], description: '活动岗位' },
      { key: 'nav-4', keys: ['Ctrl', '4'], description: '签到记录' },
      { key: 'nav-5', keys: ['Ctrl', '5'], description: '异常队列' },
    ],
  },
  {
    label: '列表操作',
    shortcuts: [
      { key: 'select-all', keys: ['Ctrl', 'A'], description: '全选' },
      { key: 'delete', keys: ['Delete'], description: '删除选中项' },
      { key: 'refresh', keys: ['F5'], description: '刷新列表' },
    ],
  },
  {
    label: '编辑操作',
    shortcuts: [
      { key: 'save', keys: ['Ctrl', 'S'], description: '保存' },
      { key: 'cancel', keys: ['Esc'], description: '取消/关闭' },
      { key: 'undo', keys: ['Ctrl', 'Z'], description: '撤销' },
    ],
  },
]
</script>

<style lang="scss" scoped>
.shortcut-groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.shortcut-group {
  .group-label {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #e4e7ed;
  }
}

.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shortcut-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
}

.shortcut-keys {
  display: flex;
  gap: 4px;

  kbd {
    display: inline-block;
    padding: 2px 6px;
    font-size: 12px;
    font-family: monospace;
    background: #f4f4f5;
    border: 1px solid #d3d4d6;
    border-radius: 4px;
    box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  }
}

.shortcut-desc {
  font-size: 14px;
  color: #606266;
}
</style>

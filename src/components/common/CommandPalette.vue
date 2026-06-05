<template>
  <el-dialog
    v-model="visible"
    title="命令面板"
    width="600px"
    :show-close="false"
    class="command-palette-dialog"
  >
    <el-input
      ref="inputRef"
      v-model="query"
      placeholder="输入命令或搜索..."
      prefix-icon="Search"
      size="large"
      clearable
      @keydown.up.prevent="navigateUp"
      @keydown.down.prevent="navigateDown"
      @keydown.enter="executeSelected"
      @keydown.esc="close"
    />

    <div class="command-list">
      <div
        v-for="(group, groupIndex) in groupedCommands"
        :key="groupIndex"
        class="command-group"
      >
        <div class="group-label">{{ group.label }}</div>
        <div
          v-for="(command, cmdIndex) in group.commands"
          :key="command.key"
          class="command-item"
          :class="{ selected: selectedIndex === getGlobalIndex(groupIndex, cmdIndex) }"
          @click="executeCommand(command)"
          @mouseenter="selectedIndex = getGlobalIndex(groupIndex, cmdIndex)"
        >
          <el-icon v-if="command.icon" class="command-icon">
            <component :is="command.icon" />
          </el-icon>
          <span class="command-label">{{ command.label }}</span>
          <span class="command-shortcut" v-if="command.shortcut">{{ command.shortcut }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="command-footer">
        <span>↑↓ 导航</span>
        <span>↵ 执行</span>
        <span>ESC 关闭</span>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  User,
  Connection,
  Calendar,
  Finished,
  Warning,
  DataAnalysis,
  Upload,
  Setting,
  Download,
  Refresh,
} from '@element-plus/icons-vue'
import { useAppStore } from '@/stores'

interface Command {
  key: string
  label: string
  icon?: typeof User
  shortcut?: string
  action: () => void
  category?: string
}

const router = useRouter()
const appStore = useAppStore()

const visible = computed({
  get: () => appStore.commandPaletteVisible,
  set: (val) => (val ? appStore.showCommandPalette() : appStore.hideCommandPalette()),
})

const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref()

const allCommands: Command[] = [
  {
    key: 'volunteers',
    label: '志愿者档案',
    icon: User,
    shortcut: 'Ctrl+1',
    action: () => router.push('/volunteers'),
    category: '导航',
  },
  {
    key: 'matching',
    label: '岗位匹配',
    icon: Connection,
    shortcut: 'Ctrl+2',
    action: () => router.push('/matching'),
    category: '导航',
  },
  {
    key: 'activities',
    label: '活动岗位',
    icon: Calendar,
    shortcut: 'Ctrl+3',
    action: () => router.push('/activities'),
    category: '导航',
  },
  {
    key: 'checkins',
    label: '签到记录',
    icon: Finished,
    shortcut: 'Ctrl+4',
    action: () => router.push('/checkins'),
    category: '导航',
  },
  {
    key: 'exceptions',
    label: '异常队列',
    icon: Warning,
    shortcut: 'Ctrl+5',
    action: () => router.push('/exceptions'),
    category: '导航',
  },
  {
    key: 'analytics',
    label: '数据分析',
    icon: DataAnalysis,
    action: () => router.push('/analytics'),
    category: '导航',
  },
  {
    key: 'import',
    label: '批量导入',
    icon: Upload,
    action: () => router.push('/import'),
    category: '操作',
  },
  {
    key: 'settings',
    label: '系统设置',
    icon: Setting,
    action: () => router.push('/settings'),
    category: '操作',
  },
  {
    key: 'export',
    label: '导出数据',
    icon: Download,
    shortcut: 'Ctrl+E',
    action: () => console.log('export'),
    category: '操作',
  },
  {
    key: 'reset',
    label: '重置数据',
    icon: Refresh,
    action: () => console.log('reset'),
    category: '操作',
  },
]

const filteredCommands = computed(() => {
  if (!query.value) return allCommands
  const q = query.value.toLowerCase()
  return allCommands.filter((cmd) => cmd.label.toLowerCase().includes(q))
})

const groupedCommands = computed(() => {
  const groups: Record<string, Command[]> = {}
  for (const cmd of filteredCommands.value) {
    const category = cmd.category || '其他'
    if (!groups[category]) {
      groups[category] = []
    }
    groups[category].push(cmd)
  }
  return Object.entries(groups).map(([label, commands]) => ({ label, commands }))
})

function getGlobalIndex(groupIndex: number, cmdIndex: number): number {
  let index = 0
  for (let i = 0; i < groupIndex; i++) {
    index += groupedCommands.value[i].commands.length
  }
  return index + cmdIndex
}

function navigateUp() {
  const total = filteredCommands.value.length
  selectedIndex.value = (selectedIndex.value - 1 + total) % total
}

function navigateDown() {
  const total = filteredCommands.value.length
  selectedIndex.value = (selectedIndex.value + 1) % total
}

function executeSelected() {
  const command = filteredCommands.value[selectedIndex.value]
  if (command) {
    executeCommand(command)
  }
}

function executeCommand(command: Command) {
  command.action()
  close()
}

function close() {
  appStore.hideCommandPalette()
  query.value = ''
  selectedIndex.value = 0
}

watch(visible, async (val) => {
  if (val) {
    await nextTick()
    inputRef.value?.focus()
  }
})
</script>

<style lang="scss" scoped>
.command-palette-dialog {
  :deep(.el-dialog__body) {
    padding: 12px 20px;
  }
}

.command-list {
  margin-top: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.command-group {
  margin-bottom: 12px;
}

.group-label {
  font-size: 12px;
  color: #909399;
  padding: 4px 8px;
}

.command-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;

  &:hover,
  &.selected {
    background: #f5f7fa;
  }

  &.selected {
    background: #ecf5ff;
  }
}

.command-icon {
  color: #606266;
}

.command-label {
  flex: 1;
  font-size: 14px;
}

.command-shortcut {
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.command-footer {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}
</style>

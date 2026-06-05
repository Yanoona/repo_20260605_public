<template>
  <header class="app-header">
    <div class="header-left">
      <el-button
        :icon="sidebarCollapsed ? 'Expand' : 'Fold'"
        text
        @click="toggleSidebar"
      />
      <h1 class="app-title">志愿者技能匹配工作台</h1>
    </div>
    <div class="header-center">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索志愿者、岗位、活动..."
        prefix-icon="Search"
        clearable
        class="global-search"
        @keyup.enter="handleGlobalSearch"
      />
    </div>
    <div class="header-right">
      <el-badge :value="unresolvedCount" :hidden="unresolvedCount === 0">
        <el-button :icon="Bell" text @click="showNotifications" />
      </el-badge>
      <el-button :icon="Setting" text @click="goToSettings" />
      <el-button :icon="Download" text @click="exportData" />
      <el-dropdown trigger="click">
        <el-button :icon="User" text />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="resetData">重置数据</el-dropdown-item>
            <el-dropdown-item @click="showBackup">数据备份</el-dropdown-item>
            <el-dropdown-item divided @click="showAbout">关于</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Bell, Setting, Download, User } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores'
import { useExceptionStore } from '@/stores'
import { clearAllData, exportAllData } from '@/services'

const router = useRouter()
const appStore = useAppStore()
const exceptionStore = useExceptionStore()

const searchKeyword = ref('')

const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const unresolvedCount = computed(() => exceptionStore.unresolvedExceptions.length)

function toggleSidebar() {
  appStore.toggleSidebar()
}

function handleGlobalSearch() {
  if (searchKeyword.value.trim()) {
    router.push({
      path: '/volunteers',
      query: { keyword: searchKeyword.value },
    })
  }
}

function showNotifications() {
  router.push('/exceptions')
}

function goToSettings() {
  router.push('/settings')
}

async function exportData() {
  try {
    const data = await exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `volunteer-data-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    ElMessage.success('数据导出成功')
  } catch {
    ElMessage.error('数据导出失败')
  }
}

async function resetData() {
  try {
    await ElMessageBox.confirm('确定要重置所有数据吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await clearAllData()
    ElMessage.success('数据已重置，请刷新页面')
    window.location.reload()
  } catch {
    // User cancelled
  }
}

function showBackup() {
  ElMessage.info('数据备份功能开发中')
}

function showAbout() {
  ElMessageBox.alert(
    '志愿者技能匹配与活动签到复盘交互复核工作台 v1.0.0\n\n用于志愿者协调员、活动负责人、物资管理员进行志愿者档案管理、技能匹配、签到复盘等工作。',
    '关于'
  )
}
</script>

<style lang="scss" scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-center {
  flex: 1;
  max-width: 500px;
  margin: 0 24px;
}

.global-search {
  width: 100%;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>

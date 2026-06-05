<template>
  <aside class="app-sidebar" :class="{ collapsed: sidebarCollapsed }">
    <el-menu
      :default-active="activeMenu"
      :collapse="sidebarCollapsed"
      router
      class="sidebar-menu"
    >
      <el-menu-item index="/volunteers">
        <el-icon><User /></el-icon>
        <template #title>志愿者档案</template>
      </el-menu-item>
      <el-menu-item index="/matching">
        <el-icon><Connection /></el-icon>
        <template #title>岗位匹配</template>
      </el-menu-item>
      <el-menu-item index="/activities">
        <el-icon><Calendar /></el-icon>
        <template #title>活动岗位</template>
      </el-menu-item>
      <el-menu-item index="/checkins">
        <el-icon><Finished /></el-icon>
        <template #title>签到记录</template>
      </el-menu-item>
      <el-menu-item index="/substitutes">
        <el-icon><Switch /></el-icon>
        <template #title>候补替补</template>
      </el-menu-item>
      <el-menu-item index="/exceptions">
        <el-icon><Warning /></el-icon>
        <template #title>异常队列</template>
      </el-menu-item>
      <el-menu-item index="/analytics">
        <el-icon><DataAnalysis /></el-icon>
        <template #title>数据分析</template>
      </el-menu-item>
      <el-menu-item index="/import">
        <el-icon><Upload /></el-icon>
        <template #title>批量导入</template>
      </el-menu-item>
    </el-menu>

    <div class="sidebar-footer">
      <el-button
        v-if="!sidebarCollapsed"
        type="primary"
        size="small"
        @click="showCommandPalette"
      >
        <el-icon><Search /></el-icon>
        命令面板
      </el-button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { User, Connection, Calendar, Finished, Switch, Warning, DataAnalysis, Upload, Search } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores'

const route = useRoute()
const appStore = useAppStore()

const activeMenu = computed(() => route.path)
const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)

function showCommandPalette() {
  appStore.showCommandPalette()
}
</script>

<style lang="scss" scoped>
.app-sidebar {
  width: 220px;
  background: #fff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;

  &.collapsed {
    width: 64px;
  }
}

.sidebar-menu {
  flex: 1;
  border-right: none;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid #e4e7ed;
}
</style>

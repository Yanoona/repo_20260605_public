<template>
  <div class="settings-page">
    <div class="page-header">
      <h2>系统设置</h2>
    </div>

    <el-row :gutter="16">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>规则配置</span>
          </template>
          <el-tabs>
            <el-tab-pane label="匹配规则">
              <RuleBuilder
                v-model="matchingRules"
                :fields="ruleFields"
              />
            </el-tab-pane>
            <el-tab-pane label="替补规则">
              <RuleBuilder
                v-model="substituteRules"
                :fields="ruleFields"
              />
            </el-tab-pane>
            <el-tab-pane label="校验规则">
              <RuleBuilder
                v-model="validationRules"
                :fields="ruleFields"
              />
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <template #header>
            <span>数据管理</span>
          </template>
          <div class="data-actions">
            <el-button type="primary" :icon="Download" @click="exportAllData" style="width: 100%">
              导出所有数据
            </el-button>
            <el-button :icon="Upload" @click="importData" style="width: 100%">
              导入数据
            </el-button>
            <el-button type="warning" :icon="Refresh" @click="resetData" style="width: 100%">
              重置为初始数据
            </el-button>
            <el-button type="danger" :icon="Delete" @click="clearAllDataLocal" style="width: 100%">
              清空所有数据
            </el-button>
          </div>
        </el-card>

        <el-card style="margin-top: 16px">
          <template #header>
            <span>快捷键</span>
          </template>
          <el-button type="primary" text @click="showShortcutHelp">
            查看所有快捷键
          </el-button>
        </el-card>

        <el-card style="margin-top: 16px">
          <template #header>
            <span>系统信息</span>
          </template>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item label="版本">v1.0.0</el-descriptions-item>
            <el-descriptions-item label="数据存储">IndexedDB</el-descriptions-item>
            <el-descriptions-item label="志愿者数">{{ volunteerCount }}</el-descriptions-item>
            <el-descriptions-item label="岗位数">{{ positionCount }}</el-descriptions-item>
            <el-descriptions-item label="签到记录">{{ checkinCount }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Upload, Refresh, Delete } from '@element-plus/icons-vue'
import RuleBuilder from '@/components/common/RuleBuilder.vue'
import { useAppStore } from '@/stores'
import { useVolunteerStore } from '@/stores'
import { usePositionStore } from '@/stores'
import { useCheckinStore } from '@/stores'
import { clearAllData as clearDB, exportAllData as exportDB } from '@/services'
import type { RuleCondition } from '@/types'

const appStore = useAppStore()
const volunteerStore = useVolunteerStore()
const positionStore = usePositionStore()
const checkinStore = useCheckinStore()

const volunteerCount = computed(() => volunteerStore.total)
const positionCount = computed(() => positionStore.total)
const checkinCount = computed(() => checkinStore.total)

const matchingRules = ref<RuleCondition[]>([])
const substituteRules = ref<RuleCondition[]>([])
const validationRules = ref<RuleCondition[]>([])

const ruleFields = [
  { label: '技能匹配度', value: 'skillMatchScore' },
  { label: '出勤率', value: 'attendanceRate' },
  { label: '服务时长', value: 'serviceHours' },
  { label: '岗位紧缺度', value: 'urgencyLevel' },
  { label: '候补人数', value: 'substituteCount' },
  { label: '状态', value: 'status' },
  { label: '优先级', value: 'priority' },
]

function showShortcutHelp() {
  appStore.showShortcutHelp()
}

async function exportAllData() {
  try {
    const data = await exportDB()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `volunteer-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    ElMessage.success('数据导出成功')
  } catch {
    ElMessage.error('数据导出失败')
  }
}

function importData() {
  ElMessage.info('请使用批量导入功能')
}

async function resetData() {
  try {
    await ElMessageBox.confirm('确定要重置为初始数据吗？当前数据将被清空。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await clearDB()
    ElMessage.success('数据已重置，请刷新页面')
    window.location.reload()
  } catch {
    // User cancelled
  }
}

async function clearAllDataLocal() {
  try {
    await ElMessageBox.confirm('确定要清空所有数据吗？此操作不可恢复。', '危险操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error',
    })
    await clearDB()
    ElMessage.success('数据已清空，请刷新页面')
    window.location.reload()
  } catch {
    // User cancelled
  }
}

onMounted(async () => {
  await volunteerStore.fetchVolunteers()
  await positionStore.fetchPositions()
  await checkinStore.fetchCheckins()
})
</script>

<style lang="scss" scoped>
.settings-page {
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

.data-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>

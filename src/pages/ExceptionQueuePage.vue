<template>
  <div class="exception-queue-page">
    <div class="page-header">
      <h2>异常分诊队列</h2>
      <el-button-group>
        <el-button :type="viewMode === 'list' ? 'primary' : 'default'" @click="viewMode = 'list'">
          列表视图
        </el-button>
        <el-button :type="viewMode === 'kanban' ? 'primary' : 'default'" @click="viewMode = 'kanban'">
          看板视图
        </el-button>
      </el-button-group>
    </div>

    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <MetricCard
          title="待处理异常"
          :value="unresolvedCount"
          icon="Warning"
          color="danger"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="严重异常"
          :value="criticalCount"
          icon="CircleClose"
          color="danger"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="今日新增"
          :value="todayCount"
          icon="Plus"
          color="warning"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="已解决"
          :value="resolvedCount"
          icon="CircleCheck"
          color="success"
        />
      </el-col>
    </el-row>

    <template v-if="viewMode === 'list'">
      <AdvancedFilterBar
        v-model="filters"
        :quick-filters="quickFilters"
        @change="handleFilterChange"
      />

      <el-card v-loading="loading">
        <el-table :data="exceptions" @row-click="showDetail">
          <el-table-column prop="eventNo" label="异常编号" width="180" />
          <el-table-column label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.eventType)">{{ getTypeLabel(row.eventType) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="严重程度" width="100">
            <template #default="{ row }">
              <StatusBadge :status="row.severity" />
            </template>
          </el-table-column>
          <el-table-column prop="entityCode" label="关联实体" width="150" />
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="triggerField" label="触发字段" width="120" />
          <el-table-column label="处理人" width="100">
            <template #default="{ row }">
              {{ row.assignedTo || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <StatusBadge :status="row.status" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status !== 'confirmed'"
                type="primary"
                text
                size="small"
                @click.stop="handleResolve(row)"
              >
                处理
              </el-button>
              <el-button type="primary" text size="small" @click.stop="showDetail(row)">
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <template v-else>
      <el-row :gutter="16">
        <el-col v-for="column in kanbanColumns" :key="column.status" :span="6">
          <div class="kanban-column">
            <div class="kanban-header">
              <span>{{ column.label }}</span>
              <el-badge :value="column.count" />
            </div>
            <el-scrollbar max-height="500">
              <div
                v-for="exception in column.items"
                :key="exception.id"
                class="kanban-card"
                @click="showDetail(exception)"
              >
                <div class="card-header">
                  <el-tag :type="getTypeTagType(exception.eventType)" size="small">
                    {{ getTypeLabel(exception.eventType) }}
                  </el-tag>
                  <StatusBadge :status="exception.severity" size="small" />
                </div>
                <div class="card-body">
                  <div class="entity-code">{{ exception.entityCode }}</div>
                  <div class="description">{{ exception.description }}</div>
                </div>
                <div class="card-footer">
                  <span>{{ formatTime(exception.createdAt) }}</span>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </el-col>
      </el-row>
    </template>

    <DetailDrawer
      v-model="detailVisible"
      title="异常详情"
      :data="currentException"
      :tabs="detailTabs"
    >
      <template #basic="{ data }">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="异常编号">{{ (data as ExceptionEvent)?.eventNo }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ getTypeLabel((data as ExceptionEvent)?.eventType) }}</el-descriptions-item>
          <el-descriptions-item label="严重程度">{{ (data as ExceptionEvent)?.severity }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <StatusBadge :status="(data as ExceptionEvent)?.status" />
          </el-descriptions-item>
          <el-descriptions-item label="触发字段">{{ (data as ExceptionEvent)?.triggerField }}</el-descriptions-item>
          <el-descriptions-item label="触发值">{{ (data as ExceptionEvent)?.triggerValue }}</el-descriptions-item>
          <el-descriptions-item label="阈值">{{ (data as ExceptionEvent)?.threshold }}</el-descriptions-item>
          <el-descriptions-item label="影响">{{ (data as ExceptionEvent)?.impact }}</el-descriptions-item>
        </el-descriptions>
      </template>
      <template #actions="{ data }">
        <div v-for="action in (data as ExceptionEvent)?.suggestedActions" :key="action" class="action-item">
          {{ action }}
        </div>
      </template>
    </DetailDrawer>

    <el-dialog v-model="resolveDialogVisible" title="处理异常" width="500px">
      <el-form :model="resolveForm" label-width="80px">
        <el-form-item label="处理人">
          <el-input v-model="resolveForm.assignedTo" />
        </el-form-item>
        <el-form-item label="解决方案">
          <el-input v-model="resolveForm.resolution" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resolveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitResolve">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import AdvancedFilterBar from '@/components/common/AdvancedFilterBar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import DetailDrawer from '@/components/common/DetailDrawer.vue'
import { useExceptionStore } from '@/stores'
import type { ExceptionEvent, FilterCondition } from '@/types'

const exceptionStore = useExceptionStore()

const { exceptions, loading } = exceptionStore

const viewMode = ref<'list' | 'kanban'>('list')
const filters = ref<FilterCondition[]>([])
const detailVisible = ref(false)
const resolveDialogVisible = ref(false)
const currentException = ref<ExceptionEvent | null>(null)

const resolveForm = reactive({
  assignedTo: '',
  resolution: '',
})

const unresolvedCount = computed(() => exceptionStore.unresolvedExceptions.length)
const criticalCount = computed(() => exceptionStore.criticalExceptions.length)
const todayCount = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return exceptionStore.exceptions.filter((e) => e.createdAt.startsWith(today)).length
})
const resolvedCount = computed(() =>
  exceptionStore.exceptions.filter((e) => e.status === 'confirmed').length
)

const quickFilters = [
  {
    field: 'eventType',
    label: '类型',
    options: [
      { label: '技能不匹配', value: 'skill_mismatch' },
      { label: '出勤异常', value: 'attendance_anomaly' },
      { label: '证明争议', value: 'proof_dispute' },
      { label: '岗位短缺', value: 'position_shortage' },
    ],
  },
  {
    field: 'severity',
    label: '严重程度',
    options: [
      { label: '低', value: 'low' },
      { label: '中', value: 'medium' },
      { label: '高', value: 'high' },
      { label: '严重', value: 'critical' },
    ],
  },
]

const detailTabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'actions', label: '建议操作' },
]

const kanbanColumns = computed(() => {
  const statuses = ['pending_review', 'pending_supplement', 'confirmed', 'rejected'] as const
  const labels = ['待处理', '待补充', '已解决', '已驳回']

  return statuses.map((status, index) => ({
    status,
    label: labels[index],
    items: exceptionStore.exceptions.filter((e) => e.status === status),
    count: exceptionStore.exceptions.filter((e) => e.status === status).length,
  }))
})

function getTypeLabel(type?: string): string {
  const labels: Record<string, string> = {
    skill_mismatch: '技能不匹配',
    attendance_anomaly: '出勤异常',
    proof_dispute: '证明争议',
    position_shortage: '岗位短缺',
    substitute_fail: '替补失败',
  }
  return type ? labels[type] || type : ''
}

function getTypeTagType(type: string): string {
  const types: Record<string, string> = {
    skill_mismatch: 'warning',
    attendance_anomaly: 'danger',
    proof_dispute: 'info',
    position_shortage: 'primary',
    substitute_fail: '',
  }
  return types[type] || ''
}

function formatTime(time: string): string {
  return dayjs(time).format('MM-DD HH:mm')
}

async function handleFilterChange(newFilters: FilterCondition[]) {
  await exceptionStore.fetchExceptions({ filters: newFilters })
}

function showDetail(exception: ExceptionEvent) {
  currentException.value = exception
  detailVisible.value = true
}

function handleResolve(exception: ExceptionEvent) {
  currentException.value = exception
  resolveForm.assignedTo = exception.assignedTo || ''
  resolveForm.resolution = ''
  resolveDialogVisible.value = true
}

async function submitResolve() {
  if (currentException.value) {
    await exceptionStore.resolveException(
      currentException.value.id,
      resolveForm.assignedTo,
      resolveForm.resolution
    )
    ElMessage.success('异常已处理')
    resolveDialogVisible.value = false
  }
}

onMounted(() => {
  exceptionStore.fetchExceptions()
})
</script>

<style lang="scss" scoped>
.exception-queue-page {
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

.stats-row {
  margin-bottom: 16px;
}

.kanban-column {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
}

.kanban-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  font-weight: 600;
}

.kanban-card {
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.card-body {
  margin-bottom: 8px;

  .entity-code {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .description {
    font-size: 13px;
    color: #606266;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.card-footer {
  font-size: 12px;
  color: #909399;
}

.action-item {
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 8px;
}
</style>

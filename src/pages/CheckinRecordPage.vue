<template>
  <div class="checkin-record-page">
    <div class="page-header">
      <h2>签到记录管理</h2>
      <el-button type="primary" :icon="Plus" @click="showCreateDialog">新增签到</el-button>
    </div>

    <BatchActionToolbar
      :actions="batchActions"
      :selected-count="selectedIds.length"
      :total-count="total"
      @action="handleBatchAction"
      @select-all="handleSelectAll"
    />

    <el-card v-loading="loading">
      <el-table :data="checkins" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column prop="recordNo" label="签到编号" width="180" />
        <el-table-column prop="volunteerName" label="志愿者" width="120" />
        <el-table-column prop="positionName" label="岗位" width="180" />
        <el-table-column prop="activityName" label="活动" min-width="150" />
        <el-table-column label="签到时间" width="160">
          <template #default="{ row }">
            {{ row.checkinTime ? formatTime(row.checkinTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="签退时间" width="160">
          <template #default="{ row }">
            {{ row.checkoutTime ? formatTime(row.checkoutTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="服务时长" width="100">
          <template #default="{ row }">{{ row.actualServiceHours }}h</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <StatusBadge :status="row.checkinStatus" />
          </template>
        </el-table-column>
        <el-table-column label="异常" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.isLate || row.isEarlyLeave" type="warning" size="small">
              {{ row.isLate ? '迟到' : '早退' }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending_review'"
              type="success"
              text
              size="small"
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button type="primary" text size="small" @click="showDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @change="fetchData"
        />
      </div>
    </el-card>

    <DetailDrawer
      v-model="detailVisible"
      title="签到详情"
      :data="currentCheckin"
      :tabs="detailTabs"
    >
      <template #basic="{ data }">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="签到编号">{{ (data as CheckinRecord)?.recordNo }}</el-descriptions-item>
          <el-descriptions-item label="志愿者">{{ (data as CheckinRecord)?.volunteerName }}</el-descriptions-item>
          <el-descriptions-item label="岗位">{{ (data as CheckinRecord)?.positionName }}</el-descriptions-item>
          <el-descriptions-item label="活动">{{ (data as CheckinRecord)?.activityName }}</el-descriptions-item>
          <el-descriptions-item label="签到时间">{{ formatTime((data as CheckinRecord)?.checkinTime) }}</el-descriptions-item>
          <el-descriptions-item label="签退时间">{{ formatTime((data as CheckinRecord)?.checkoutTime) }}</el-descriptions-item>
          <el-descriptions-item label="实际时长">{{ (data as CheckinRecord)?.actualServiceHours }}h</el-descriptions-item>
          <el-descriptions-item label="预期时长">{{ (data as CheckinRecord)?.expectedServiceHours }}h</el-descriptions-item>
        </el-descriptions>
      </template>
      <template #proof="{ data }">
        <el-empty v-if="!(data as CheckinRecord)?.proofId" description="暂无证明材料" />
        <div v-else>
          <p>证明ID: {{ (data as CheckinRecord)?.proofId }}</p>
        </div>
      </template>
    </DetailDrawer>

    <el-dialog v-model="formVisible" title="新增签到记录" width="500px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="志愿者" prop="volunteerId">
          <el-select v-model="formData.volunteerId" placeholder="选择志愿者" filterable>
            <el-option
              v-for="v in volunteers"
              :key="v.id"
              :label="v.realName"
              :value="v.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="岗位" prop="positionId">
          <el-select v-model="formData.positionId" placeholder="选择岗位" filterable>
            <el-option
              v-for="p in positions"
              :key="p.id"
              :label="p.positionName"
              :value="p.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="签到时间" prop="checkinTime">
          <el-date-picker v-model="formData.checkinTime" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="签退时间">
          <el-date-picker v-model="formData.checkoutTime" type="datetime" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import BatchActionToolbar from '@/components/common/BatchActionToolbar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import DetailDrawer from '@/components/common/DetailDrawer.vue'
import { useCheckinStore } from '@/stores'
import { useVolunteerStore } from '@/stores'
import { usePositionStore } from '@/stores'
import type { CheckinRecord } from '@/types'

const checkinStore = useCheckinStore()
const volunteerStore = useVolunteerStore()
const positionStore = usePositionStore()

const { checkins, loading, total, page, pageSize, selectedIds } = checkinStore
const volunteers = computed(() => volunteerStore.volunteers)
const positions = computed(() => positionStore.positions)

const detailVisible = ref(false)
const formVisible = ref(false)
const currentCheckin = ref<CheckinRecord | null>(null)
const formRef = ref()

const batchActions = [
  { key: 'approve', label: '批量通过', type: 'success' as const },
  { key: 'export', label: '导出选中' },
]

const detailTabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'proof', label: '证明材料' },
]

const formData = reactive({
  volunteerId: '',
  positionId: '',
  checkinTime: '',
  checkoutTime: '',
})

const formRules = {
  volunteerId: [{ required: true, message: '请选择志愿者', trigger: 'change' }],
  positionId: [{ required: true, message: '请选择岗位', trigger: 'change' }],
  checkinTime: [{ required: true, message: '请选择签到时间', trigger: 'change' }],
}

function formatTime(time?: string): string {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-'
}

async function fetchData() {
  await checkinStore.fetchCheckins()
}

function handleSelectionChange(selection: CheckinRecord[]) {
  checkinStore.selectedIds = selection.map((c) => c.id)
}

function handleSelectAll(value: boolean) {
  if (value) {
    checkinStore.selectedIds = checkinStore.checkins.map((c) => c.id)
  } else {
    checkinStore.clearSelection()
  }
}

async function handleBatchAction(action: string) {
  switch (action) {
    case 'approve':
      for (const id of checkinStore.selectedIds) {
        await checkinStore.approveCheckin(id, 'admin')
      }
      ElMessage.success('批量通过成功')
      break
    case 'export':
      // Export logic
      break
  }
  checkinStore.clearSelection()
  await fetchData()
}

function showDetail(checkin: CheckinRecord) {
  currentCheckin.value = checkin
  detailVisible.value = true
}

function showCreateDialog() {
  Object.assign(formData, {
    volunteerId: '',
    positionId: '',
    checkinTime: '',
    checkoutTime: '',
  })
  formVisible.value = true
}

async function handleApprove(checkin: CheckinRecord) {
  await checkinStore.approveCheckin(checkin.id, 'admin')
  ElMessage.success('审核通过')
  await fetchData()
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    const volunteer = volunteers.value.find((v) => v.id === formData.volunteerId)
    const position = positions.value.find((p) => p.id === formData.positionId)

    await checkinStore.createCheckin({
      volunteerId: formData.volunteerId,
      volunteerName: volunteer?.realName || '',
      volunteerNo: volunteer?.volunteerNo || '',
      positionId: formData.positionId,
      positionName: position?.positionName || '',
      activityId: position?.activityId || '',
      activityName: position?.activityName || '',
      checkinTime: formData.checkinTime,
      checkoutTime: formData.checkoutTime || undefined,
      checkinStatus: 'checked_in',
    })

    ElMessage.success('创建成功')
    formVisible.value = false
    await fetchData()
  } catch {
    // Validation failed
  }
}

onMounted(async () => {
  await volunteerStore.fetchVolunteers()
  await positionStore.fetchPositions()
  await fetchData()
})
</script>

<style lang="scss" scoped>
.checkin-record-page {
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

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

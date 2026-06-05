<template>
  <div class="substitute-rule-page">
    <div class="page-header">
      <h2>候补替补规则</h2>
      <el-button type="primary" :icon="Plus" @click="showCreateDialog">新增规则</el-button>
    </div>

    <el-row :gutter="16">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>候补队列</span>
          </template>
          <el-table :data="activeSubstitutes" max-height="400">
            <el-table-column prop="queueNo" label="队列编号" width="150" />
            <el-table-column prop="volunteerName" label="志愿者" width="100" />
            <el-table-column prop="positionName" label="目标岗位" width="150" />
            <el-table-column prop="priority" label="优先级" width="80" />
            <el-table-column prop="reason" label="原因" show-overflow-tooltip />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button type="primary" text size="small" @click="handleMatch(row)">
                  匹配
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <span>规则沙盒</span>
          </template>
          <el-form :model="sandboxForm" label-width="100px">
            <el-form-item label="选择志愿者">
              <el-select v-model="sandboxForm.volunteerId" placeholder="选择志愿者">
                <el-option v-for="v in volunteers" :key="v.id" :label="v.realName" :value="v.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="选择岗位">
              <el-select v-model="sandboxForm.positionId" placeholder="选择岗位">
                <el-option v-for="p in positions" :key="p.id" :label="p.positionName" :value="p.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="替补原因">
              <el-input v-model="sandboxForm.reason" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="runSimulation">模拟运行</el-button>
            </el-form-item>
          </el-form>

          <el-divider />

          <div v-if="simulationResult" class="simulation-result">
            <h4>模拟结果</h4>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="匹配状态">
                <el-tag :type="simulationResult.matched ? 'success' : 'info'">
                  {{ simulationResult.matched ? '可匹配' : '不可匹配' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="优先级">{{ simulationResult.priority }}</el-descriptions-item>
              <el-descriptions-item label="预计等待时间">{{ simulationResult.waitTime }}</el-descriptions-item>
              <el-descriptions-item label="备注">{{ simulationResult.note }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px">
      <template #header>
        <span>已匹配记录</span>
      </template>
      <el-table :data="matchedSubstitutes">
        <el-table-column prop="queueNo" label="队列编号" width="150" />
        <el-table-column prop="volunteerName" label="志愿者" width="100" />
        <el-table-column prop="positionName" label="原岗位" width="150" />
        <el-table-column label="匹配岗位" width="150">
          <template #default="{ row }">
            {{ getMatchedPositionName(row.matchedPositionId) }}
          </template>
        </el-table-column>
        <el-table-column label="匹配时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.matchedTime) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="formVisible" title="新增候补规则" width="500px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="志愿者" prop="volunteerId">
          <el-select v-model="formData.volunteerId" placeholder="选择志愿者" filterable>
            <el-option v-for="v in volunteers" :key="v.id" :label="v.realName" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标岗位" prop="positionId">
          <el-select v-model="formData.positionId" placeholder="选择岗位" filterable>
            <el-option v-for="p in positions" :key="p.id" :label="p.positionName" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number v-model="formData.priority" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="formData.reason" type="textarea" :rows="3" />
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
import { useSubstituteStore } from '@/stores'
import { useVolunteerStore } from '@/stores'
import { usePositionStore } from '@/stores'
import type { SubstituteQueue } from '@/types'

const substituteStore = useSubstituteStore()
const volunteerStore = useVolunteerStore()
const positionStore = usePositionStore()

const volunteers = computed(() => volunteerStore.volunteers)
const positions = computed(() => positionStore.positions)
const activeSubstitutes = computed(() => substituteStore.activeSubstitutes)
const matchedSubstitutes = computed(() => substituteStore.matchedSubstitutes)

const formVisible = ref(false)
const formRef = ref()

const sandboxForm = reactive({
  volunteerId: '',
  positionId: '',
  reason: '',
})

const simulationResult = ref<{
  matched: boolean
  priority: number
  waitTime: string
  note: string
} | null>(null)

const formData = reactive({
  volunteerId: '',
  positionId: '',
  priority: 1,
  reason: '',
})

const formRules = {
  volunteerId: [{ required: true, message: '请选择志愿者', trigger: 'change' }],
  positionId: [{ required: true, message: '请选择岗位', trigger: 'change' }],
  reason: [{ required: true, message: '请输入原因', trigger: 'blur' }],
}

function formatTime(time?: string): string {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

function getMatchedPositionName(positionId?: string): string {
  if (!positionId) return '-'
  const position = positions.value.find((p) => p.id === positionId)
  return position?.positionName || positionId
}

function showCreateDialog() {
  Object.assign(formData, {
    volunteerId: '',
    positionId: '',
    priority: 1,
    reason: '',
  })
  formVisible.value = true
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    const volunteer = volunteers.value.find((v) => v.id === formData.volunteerId)
    const position = positions.value.find((p) => p.id === formData.positionId)

    await substituteStore.createSubstitute({
      volunteerId: formData.volunteerId,
      volunteerName: volunteer?.realName || '',
      volunteerNo: volunteer?.volunteerNo || '',
      positionId: formData.positionId,
      positionName: position?.positionName || '',
      activityId: position?.activityId || '',
      activityName: position?.activityName || '',
      priority: formData.priority,
      reason: formData.reason,
    })

    ElMessage.success('创建成功')
    formVisible.value = false
    await substituteStore.fetchSubstitutes()
  } catch {
    // Validation failed
  }
}

async function handleMatch(substitute: SubstituteQueue) {
  const availablePositions = positions.value.filter(
    (p) => p.assignedCount < p.requiredCount
  )
  if (availablePositions.length > 0) {
    await substituteStore.matchSubstitute(substitute.id, availablePositions[0].id)
    ElMessage.success('匹配成功')
    await substituteStore.fetchSubstitutes()
  } else {
    ElMessage.warning('暂无可用岗位')
  }
}

function runSimulation() {
  if (!sandboxForm.volunteerId || !sandboxForm.positionId) {
    ElMessage.warning('请选择志愿者和岗位')
    return
  }

  const position = positions.value.find((p) => p.id === sandboxForm.positionId)
  const hasVacancy = position ? position.assignedCount < position.requiredCount : false

  simulationResult.value = {
    matched: hasVacancy,
    priority: activeSubstitutes.value.length + 1,
    waitTime: hasVacancy ? '即时' : '约2小时',
    note: hasVacancy ? '岗位有空缺，可立即匹配' : '岗位已满，需等待空缺',
  }
}

onMounted(async () => {
  await volunteerStore.fetchVolunteers()
  await positionStore.fetchPositions()
  await substituteStore.fetchSubstitutes()
})
</script>

<style lang="scss" scoped>
.substitute-rule-page {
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

.simulation-result {
  h4 {
    margin-bottom: 12px;
  }
}
</style>

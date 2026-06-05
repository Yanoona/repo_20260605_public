<template>
  <div class="activity-list-page">
    <div class="page-header">
      <h2>活动岗位管理</h2>
      <el-button type="primary" :icon="Plus" @click="showCreateDialog">新增岗位</el-button>
    </div>

    <AdvancedFilterBar
      v-model="filters"
      :quick-filters="quickFilters"
      show-date-range
      @change="handleFilterChange"
    />

    <el-card v-loading="loading">
      <el-table :data="positions" @row-click="showDetail">
        <el-table-column prop="positionCode" label="岗位编号" width="150" />
        <el-table-column prop="positionName" label="岗位名称" width="200" />
        <el-table-column prop="activityName" label="所属活动" min-width="180" />
        <el-table-column prop="location" label="地点" width="150" />
        <el-table-column label="人员配置" width="120">
          <template #default="{ row }">
            <span>{{ row.assignedCount }}/{{ row.requiredCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="匹配率" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.matchRate * 100" :stroke-width="6" />
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="100">
          <template #default="{ row }">
            <StatusBadge :status="row.priority" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <StatusBadge :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click.stop="showEditDialog(row)">
              编辑
            </el-button>
            <el-button type="danger" text size="small" @click.stop="handleDelete(row)">
              删除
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

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑岗位' : '新增岗位'" width="700px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="岗位名称" prop="positionName">
              <el-input v-model="formData.positionName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属活动" prop="activityName">
              <el-input v-model="formData.activityName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="地点" prop="location">
              <el-input v-model="formData.location" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="responsiblePerson">
              <el-input v-model="formData.responsiblePerson" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker v-model="formData.startTime" type="datetime" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-date-picker v-model="formData.endTime" type="datetime" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="需求人数" prop="requiredCount">
              <el-input-number v-model="formData.requiredCount" :min="1" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="formData.priority">
                <el-option label="低" value="low" />
                <el-option label="中" value="medium" />
                <el-option label="高" value="high" />
                <el-option label="紧急" value="critical" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="必需技能" prop="requiredSkillIds">
          <el-select v-model="formData.requiredSkillIds" multiple placeholder="选择必需技能">
            <el-option v-for="skill in allSkills" :key="skill.id" :label="skill.skillName" :value="skill.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" :rows="3" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import AdvancedFilterBar from '@/components/common/AdvancedFilterBar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePositionStore } from '@/stores'
import { useSkillTagStore } from '@/stores'
import type { ActivityPosition, FilterCondition } from '@/types'

const positionStore = usePositionStore()
const skillTagStore = useSkillTagStore()

const { positions, loading, total, page, pageSize } = positionStore

const filters = ref<FilterCondition[]>([])
const formVisible = ref(false)
const isEdit = ref(false)
const currentPosition = ref<ActivityPosition | null>(null)
const formRef = ref()

const allSkills = computed(() => skillTagStore.skillTags)

const quickFilters = [
  {
    field: 'status',
    label: '状态',
    options: [
      { label: '计划中', value: 'planning' },
      { label: '招募中', value: 'recruiting' },
      { label: '进行中', value: 'ongoing' },
      { label: '已完成', value: 'completed' },
    ],
  },
  {
    field: 'priority',
    label: '优先级',
    options: [
      { label: '低', value: 'low' },
      { label: '中', value: 'medium' },
      { label: '高', value: 'high' },
      { label: '紧急', value: 'critical' },
    ],
  },
]

const formData = reactive({
  positionName: '',
  activityName: '',
  activityId: '',
  location: '',
  responsiblePerson: '',
  responsiblePersonId: '',
  startTime: '',
  endTime: '',
  requiredCount: 1,
  priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
  requiredSkillIds: [] as string[],
  description: '',
})

const formRules = {
  positionName: [{ required: true, message: '请输入岗位名称', trigger: 'blur' }],
  activityName: [{ required: true, message: '请输入所属活动', trigger: 'blur' }],
  location: [{ required: true, message: '请输入地点', trigger: 'blur' }],
  requiredCount: [{ required: true, message: '请输入需求人数', trigger: 'blur' }],
}

async function fetchData() {
  await positionStore.fetchPositions()
}

async function handleFilterChange(newFilters: FilterCondition[]) {
  positionStore.filters = newFilters
  await fetchData()
}

function showDetail(position: ActivityPosition) {
  currentPosition.value = position
}

function showCreateDialog() {
  isEdit.value = false
  Object.assign(formData, {
    positionName: '',
    activityName: '',
    activityId: '',
    location: '',
    responsiblePerson: '',
    responsiblePersonId: '',
    startTime: '',
    endTime: '',
    requiredCount: 1,
    priority: 'medium',
    requiredSkillIds: [],
    description: '',
  })
  formVisible.value = true
}

function showEditDialog(position: ActivityPosition) {
  isEdit.value = true
  currentPosition.value = position
  Object.assign(formData, {
    positionName: position.positionName,
    activityName: position.activityName,
    activityId: position.activityId,
    location: position.location,
    responsiblePerson: position.responsiblePerson,
    responsiblePersonId: position.responsiblePersonId,
    startTime: position.startTime,
    endTime: position.endTime,
    requiredCount: position.requiredCount,
    priority: position.priority,
    requiredSkillIds: position.requiredSkillIds,
    description: position.description || '',
  })
  formVisible.value = true
}

async function handleDelete(position: ActivityPosition) {
  try {
    await ElMessageBox.confirm(`确定要删除岗位 ${position.positionName} 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await positionStore.deletePosition(position.id)
    ElMessage.success('删除成功')
    await fetchData()
  } catch {
    // User cancelled
  }
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    if (isEdit.value && currentPosition.value) {
      await positionStore.updatePosition(currentPosition.value.id, formData)
      ElMessage.success('更新成功')
    } else {
      await positionStore.createPosition(formData)
      ElMessage.success('创建成功')
    }
    formVisible.value = false
    await fetchData()
  } catch {
    // Validation failed
  }
}

onMounted(async () => {
  await skillTagStore.fetchSkillTags()
  await fetchData()
})
</script>

<style lang="scss" scoped>
.activity-list-page {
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

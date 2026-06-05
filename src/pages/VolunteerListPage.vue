<template>
  <div class="volunteer-list-page">
    <div class="page-header">
      <h2>志愿者档案总览</h2>
      <el-button type="primary" :icon="Plus" @click="showCreateDialog">新增志愿者</el-button>
    </div>

    <AdvancedFilterBar
      v-model="filters"
      :quick-filters="quickFilters"
      show-date-range
      @change="handleFilterChange"
    />

    <BatchActionToolbar
      :actions="batchActions"
      :selected-count="selectedIds.length"
      :total-count="total"
      @action="handleBatchAction"
      @select-all="handleSelectAll"
    />

    <el-card v-loading="loading">
      <el-table
        :data="volunteers"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="volunteerNo" label="编号" width="150" />
        <el-table-column prop="realName" label="姓名" width="120" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="organization" label="所属组织" min-width="150" />
        <el-table-column label="技能标签" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="skillId in row.skillIds.slice(0, 3)" :key="skillId" size="small" class="skill-tag">
              {{ getSkillName(skillId) }}
            </el-tag>
            <el-tag v-if="row.skillIds.length > 3" size="small" type="info">
              +{{ row.skillIds.length - 3 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="出勤率" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.attendanceRate * 100" :stroke-width="6" />
          </template>
        </el-table-column>
        <el-table-column prop="totalServiceHours" label="服务时长" width="100">
          <template #default="{ row }">{{ row.totalServiceHours }}h</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <StatusBadge :status="row.volunteerStatus" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click.stop="showDetail(row)">
              详情
            </el-button>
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

    <DetailDrawer
      v-model="detailVisible"
      title="志愿者详情"
      :data="currentVolunteer"
      :tabs="detailTabs"
      show-edit
      @edit="showEditDialog(currentVolunteer!)"
    >
      <template #basic="{ data }">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="编号">{{ (data as Volunteer)?.volunteerNo }}</el-descriptions-item>
          <el-descriptions-item label="姓名">{{ (data as Volunteer)?.realName }}</el-descriptions-item>
          <el-descriptions-item label="电话">{{ (data as Volunteer)?.phone }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ (data as Volunteer)?.email }}</el-descriptions-item>
          <el-descriptions-item label="所属组织">{{ (data as Volunteer)?.organization }}</el-descriptions-item>
          <el-descriptions-item label="加入日期">{{ (data as Volunteer)?.joinDate }}</el-descriptions-item>
        </el-descriptions>
      </template>
      <template #skills="{ data }">
        <el-tag v-for="skillId in (data as Volunteer)?.skillIds" :key="skillId" class="skill-tag">
          {{ getSkillName(skillId) }}
        </el-tag>
      </template>
      <template #stats="{ data }">
        <el-row :gutter="16">
          <el-col :span="8">
            <MetricCard title="参与活动" :value="(data as Volunteer)?.activityCount || 0" icon="Calendar" color="primary" />
          </el-col>
          <el-col :span="8">
            <MetricCard title="服务时长" :value="(data as Volunteer)?.totalServiceHours || 0" unit="小时" icon="Clock" color="success" />
          </el-col>
          <el-col :span="8">
            <MetricCard title="出勤率" :value="(((data as Volunteer)?.attendanceRate || 0) * 100).toFixed(0)" unit="%" icon="TrendCharts" color="warning" />
          </el-col>
        </el-row>
      </template>
    </DetailDrawer>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑志愿者' : '新增志愿者'" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="formData.realName" />
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="formData.phone" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="formData.gender">
            <el-radio value="male">男</el-radio>
            <el-radio value="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属组织" prop="organization">
          <el-input v-model="formData.organization" />
        </el-form-item>
        <el-form-item label="技能标签" prop="skillIds">
          <el-select v-model="formData.skillIds" multiple placeholder="选择技能">
            <el-option v-for="skill in allSkills" :key="skill.id" :label="skill.skillName" :value="skill.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="3" />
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
import BatchActionToolbar from '@/components/common/BatchActionToolbar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import DetailDrawer from '@/components/common/DetailDrawer.vue'
import { useVolunteerStore } from '@/stores'
import { useSkillTagStore } from '@/stores'
import type { Volunteer, FilterCondition } from '@/types'

const volunteerStore = useVolunteerStore()
const skillTagStore = useSkillTagStore()

const { volunteers, loading, total, page, pageSize, selectedIds } = volunteerStore

const filters = ref<FilterCondition[]>([])
const detailVisible = ref(false)
const formVisible = ref(false)
const isEdit = ref(false)
const currentVolunteer = ref<Volunteer | null>(null)
const formRef = ref()

const allSkills = computed(() => skillTagStore.skillTags)

const quickFilters = [
  {
    field: 'volunteerStatus',
    label: '状态',
    options: [
      { label: '活跃', value: 'active' },
      { label: '未激活', value: 'inactive' },
      { label: '暂停', value: 'suspended' },
    ],
  },
  {
    field: 'gender',
    label: '性别',
    options: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
    ],
  },
]

const batchActions = [
  { key: 'confirm', label: '批量确认', type: 'primary' as const },
  { key: 'export', label: '导出选中' },
  { key: 'delete', label: '批量删除', type: 'danger' as const, confirm: '确定要删除选中的志愿者吗？' },
]

const detailTabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'skills', label: '技能标签' },
  { key: 'stats', label: '统计数据' },
]

const formData = reactive({
  realName: '',
  phone: '',
  email: '',
  gender: 'male' as 'male' | 'female',
  organization: '',
  skillIds: [] as string[],
  remark: '',
})

const formRules = {
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  organization: [{ required: true, message: '请输入所属组织', trigger: 'blur' }],
}

function getSkillName(skillId: string): string {
  const skill = allSkills.value.find((s) => s.id === skillId)
  return skill?.skillName || skillId
}

async function fetchData() {
  await volunteerStore.fetchVolunteers()
}

async function handleFilterChange(newFilters: FilterCondition[]) {
  volunteerStore.setFilters(newFilters)
  await fetchData()
}

function handleSelectionChange(selection: Volunteer[]) {
  volunteerStore.selectedIds = selection.map((v) => v.id)
}

function handleSelectAll(value: boolean) {
  if (value) {
    volunteerStore.selectAll()
  } else {
    volunteerStore.clearSelection()
  }
}

async function handleBatchAction(action: string) {
  switch (action) {
    case 'confirm':
      await volunteerStore.batchUpdateStatus(volunteerStore.selectedIds, 'confirmed')
      ElMessage.success('批量确认成功')
      break
    case 'export':
      // Export logic
      break
    case 'delete':
      for (const id of volunteerStore.selectedIds) {
        await volunteerStore.deleteVolunteer(id)
      }
      ElMessage.success('批量删除成功')
      break
  }
  volunteerStore.clearSelection()
  await fetchData()
}

function handleRowClick(row: Volunteer) {
  showDetail(row)
}

function showDetail(volunteer: Volunteer) {
  currentVolunteer.value = volunteer
  detailVisible.value = true
}

function showCreateDialog() {
  isEdit.value = false
  Object.assign(formData, {
    realName: '',
    phone: '',
    email: '',
    gender: 'male',
    organization: '',
    skillIds: [],
    remark: '',
  })
  formVisible.value = true
}

function showEditDialog(volunteer: Volunteer) {
  isEdit.value = true
  currentVolunteer.value = volunteer
  Object.assign(formData, {
    realName: volunteer.realName,
    phone: volunteer.phone,
    email: volunteer.email || '',
    gender: volunteer.gender,
    organization: volunteer.organization,
    skillIds: volunteer.skillIds,
    remark: volunteer.remark || '',
  })
  formVisible.value = true
}

async function handleDelete(volunteer: Volunteer) {
  try {
    await ElMessageBox.confirm(`确定要删除志愿者 ${volunteer.realName} 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await volunteerStore.deleteVolunteer(volunteer.id)
    ElMessage.success('删除成功')
    await fetchData()
  } catch {
    // User cancelled
  }
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    if (isEdit.value && currentVolunteer.value) {
      await volunteerStore.updateVolunteer(currentVolunteer.value.id, formData)
      ElMessage.success('更新成功')
    } else {
      await volunteerStore.createVolunteer(formData)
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
.volunteer-list-page {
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

.skill-tag {
  margin-right: 4px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

<template>
  <div class="matching-workbench-page">
    <div class="page-header">
      <h2>岗位匹配工作区</h2>
      <el-button type="primary" :icon="Refresh" @click="generateMatches">重新匹配</el-button>
    </div>

    <el-row :gutter="16">
      <el-col :span="8">
        <el-card class="selector-card">
          <template #header>
            <span>选择志愿者</span>
          </template>
          <el-input v-model="volunteerSearch" placeholder="搜索志愿者" prefix-icon="Search" clearable />
          <el-scrollbar max-height="400">
            <div
              v-for="volunteer in filteredVolunteers"
              :key="volunteer.id"
              class="select-item"
              :class="{ selected: selectedVolunteer?.id === volunteer.id }"
              @click="selectVolunteer(volunteer)"
            >
              <div class="item-main">
                <span class="name">{{ volunteer.realName }}</span>
                <span class="code">{{ volunteer.volunteerNo }}</span>
              </div>
              <div class="item-meta">
                <el-tag size="small">{{ volunteer.organization }}</el-tag>
                <span class="rate">{{ (volunteer.attendanceRate * 100).toFixed(0) }}%</span>
              </div>
            </div>
          </el-scrollbar>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="selector-card">
          <template #header>
            <span>选择岗位</span>
          </template>
          <el-input v-model="positionSearch" placeholder="搜索岗位" prefix-icon="Search" clearable />
          <el-scrollbar max-height="400">
            <div
              v-for="position in filteredPositions"
              :key="position.id"
              class="select-item"
              :class="{ selected: selectedPosition?.id === position.id }"
              @click="selectPosition(position)"
            >
              <div class="item-main">
                <span class="name">{{ position.positionName }}</span>
                <span class="code">{{ position.positionCode }}</span>
              </div>
              <div class="item-meta">
                <StatusBadge :status="position.priority" size="small" />
                <span class="count">{{ position.assignedCount }}/{{ position.requiredCount }}</span>
              </div>
            </div>
          </el-scrollbar>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="result-card">
          <template #header>
            <span>匹配结果</span>
          </template>
          <div v-if="matchResult" class="match-result">
            <div class="score-display">
              <el-progress
                type="dashboard"
                :percentage="matchResult.totalScore * 100"
                :color="getScoreColor(matchResult.totalScore)"
              >
                <template #default="{ percentage }">
                  <span class="score-value">{{ percentage.toFixed(0) }}</span>
                  <span class="score-label">匹配度</span>
                </template>
              </el-progress>
            </div>
            <el-divider />
            <div class="score-breakdown">
              <div class="score-item">
                <span class="label">技能匹配</span>
                <el-progress :percentage="matchResult.skillMatchScore * 100" :stroke-width="8" />
              </div>
              <div class="score-item">
                <span class="label">出勤记录</span>
                <el-progress :percentage="matchResult.attendanceScore * 100" :stroke-width="8" />
              </div>
              <div class="score-item">
                <span class="label">紧急程度</span>
                <el-progress :percentage="matchResult.urgencyScore * 100" :stroke-width="8" />
              </div>
              <div class="score-item">
                <span class="label">候补优先</span>
                <el-progress :percentage="matchResult.substituteScore * 100" :stroke-width="8" />
              </div>
            </div>
            <el-divider />
            <div class="match-reasons">
              <h4>匹配原因</h4>
              <ul>
                <li v-for="reason in matchResult.matchReasons" :key="reason">{{ reason }}</li>
              </ul>
            </div>
            <div v-if="matchResult.riskFactors.length > 0" class="risk-factors">
              <h4>风险因素</h4>
              <ul>
                <li v-for="risk in matchResult.riskFactors" :key="risk" class="risk">{{ risk }}</li>
              </ul>
            </div>
            <el-button type="primary" class="assign-btn" @click="handleAssign">
              确认派岗
            </el-button>
          </div>
          <el-empty v-else description="请选择志愿者和岗位" />
        </el-card>
      </el-col>
    </el-row>

    <el-card class="suggestions-card">
      <template #header>
        <div class="suggestions-header">
          <span>推荐匹配</span>
          <el-tag>{{ topSuggestions.length }} 条</el-tag>
        </div>
      </template>
      <el-table :data="topSuggestions" max-height="300">
        <el-table-column label="志愿者" width="150">
          <template #default="{ row }">
            {{ row.volunteerName }}
          </template>
        </el-table-column>
        <el-table-column label="岗位" width="200">
          <template #default="{ row }">
            {{ row.positionName }}
          </template>
        </el-table-column>
        <el-table-column label="匹配度" width="150">
          <template #default="{ row }">
            <el-progress :percentage="row.totalScore * 100" :stroke-width="6" />
          </template>
        </el-table-column>
        <el-table-column label="风险">
          <template #default="{ row }">
            <el-tag v-if="row.riskFactors.length > 0" type="warning" size="small">
              {{ row.riskFactors.length }} 项风险
            </el-tag>
            <el-tag v-else type="success" size="small">无风险</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="applySuggestion(row)">
              应用
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { useVolunteerStore } from '@/stores'
import { usePositionStore } from '@/stores'
import { useMatchingStore } from '@/stores'
import type { Volunteer, ActivityPosition, MatchingSuggestion } from '@/types'

const volunteerStore = useVolunteerStore()
const positionStore = usePositionStore()
const matchingStore = useMatchingStore()

const volunteerSearch = ref('')
const positionSearch = ref('')
const selectedVolunteer = ref<Volunteer | null>(null)
const selectedPosition = ref<ActivityPosition | null>(null)

const filteredVolunteers = computed(() => {
  const list = volunteerStore.volunteers
  if (!volunteerSearch.value) return list
  const keyword = volunteerSearch.value.toLowerCase()
  return list.filter(
    (v) =>
      v.realName.toLowerCase().includes(keyword) ||
      v.volunteerNo.toLowerCase().includes(keyword)
  )
})

const filteredPositions = computed(() => {
  const list = positionStore.positions
  if (!positionSearch.value) return list
  const keyword = positionSearch.value.toLowerCase()
  return list.filter(
    (p) =>
      p.positionName.toLowerCase().includes(keyword) ||
      p.positionCode.toLowerCase().includes(keyword)
  )
})

const matchResult = computed(() => matchingStore.suggestions[0])

const topSuggestions = computed(() => matchingStore.topSuggestions)

function getScoreColor(score: number): string {
  if (score >= 0.8) return '#67c23a'
  if (score >= 0.6) return '#e6a23c'
  return '#f56c6c'
}

function selectVolunteer(volunteer: Volunteer) {
  selectedVolunteer.value = volunteer
  matchingStore.setSelectedVolunteer(volunteer)
  calculateMatch()
}

function selectPosition(position: ActivityPosition) {
  selectedPosition.value = position
  matchingStore.setSelectedPosition(position)
  calculateMatch()
}

async function calculateMatch() {
  if (selectedVolunteer.value && selectedPosition.value) {
    const result = await matchingStore.calculateScore(
      selectedVolunteer.value,
      selectedPosition.value
    )
    matchingStore.suggestions = [
      {
        volunteerId: selectedVolunteer.value.id,
        volunteerName: selectedVolunteer.value.realName,
        volunteerNo: selectedVolunteer.value.volunteerNo,
        positionId: selectedPosition.value.id,
        positionName: selectedPosition.value.positionName,
        ...result,
        recommendedPriority: Math.round((1 - result.totalScore) * 10),
      },
    ]
  }
}

async function generateMatches() {
  await matchingStore.generateSuggestions(
    volunteerStore.volunteers,
    positionStore.positions
  )
  ElMessage.success('匹配完成')
}

function applySuggestion(suggestion: MatchingSuggestion) {
  const volunteer = volunteerStore.volunteers.find((v) => v.id === suggestion.volunteerId)
  const position = positionStore.positions.find((p) => p.id === suggestion.positionId)
  if (volunteer && position) {
    selectedVolunteer.value = volunteer
    selectedPosition.value = position
    calculateMatch()
  }
}

function handleAssign() {
  if (selectedVolunteer.value && selectedPosition.value) {
    ElMessage.success(
      `已将 ${selectedVolunteer.value.realName} 派岗至 ${selectedPosition.value.positionName}`
    )
  }
}

onMounted(async () => {
  await volunteerStore.fetchVolunteers()
  await positionStore.fetchPositions()
})
</script>

<style lang="scss" scoped>
.matching-workbench-page {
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

.selector-card,
.result-card,
.suggestions-card {
  margin-bottom: 16px;
}

.select-item {
  padding: 12px;
  border-bottom: 1px solid #e4e7ed;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #f5f7fa;
  }

  &.selected {
    background: #ecf5ff;
  }
}

.item-main {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;

  .name {
    font-weight: 500;
  }

  .code {
    color: #909399;
    font-size: 12px;
  }
}

.item-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .rate,
  .count {
    font-size: 12px;
    color: #909399;
  }
}

.match-result {
  text-align: center;
}

.score-display {
  padding: 20px;

  .score-value {
    font-size: 32px;
    font-weight: 600;
  }

  .score-label {
    display: block;
    font-size: 14px;
    color: #909399;
  }
}

.score-breakdown {
  text-align: left;
}

.score-item {
  margin-bottom: 12px;

  .label {
    display: block;
    font-size: 12px;
    color: #909399;
    margin-bottom: 4px;
  }
}

.match-reasons,
.risk-factors {
  text-align: left;
  margin-bottom: 16px;

  h4 {
    font-size: 14px;
    margin-bottom: 8px;
  }

  ul {
    margin: 0;
    padding-left: 20px;
    font-size: 13px;
  }

  .risk {
    color: #f56c6c;
  }
}

.assign-btn {
  width: 100%;
  margin-top: 16px;
}

.suggestions-header {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>

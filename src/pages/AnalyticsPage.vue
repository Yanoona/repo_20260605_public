<template>
  <div class="analytics-page">
    <div class="page-header">
      <h2>数据分析面板</h2>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        @change="refreshData"
      />
    </div>

    <el-row :gutter="16" class="metrics-row">
      <el-col :span="6">
        <MetricCard
          title="岗位匹配率"
          :value="matchRate"
          unit="%"
          icon="Connection"
          color="primary"
          :trend="matchRateTrend"
          :trend-value="5.2"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="签到完成率"
          :value="checkinRate"
          unit="%"
          icon="Finished"
          color="success"
          :trend="checkinRateTrend"
          :trend-value="3.1"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="临时缺席率"
          :value="absentRate"
          unit="%"
          icon="Warning"
          color="warning"
          :trend="absentRateTrend"
          :trend-value="-2.3"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="平均服务时长"
          :value="avgServiceHours"
          unit="小时"
          icon="Clock"
          color="info"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :span="12">
        <ChartWidget
          title="岗位匹配率趋势"
          :data="matchRateChartData"
          :height="350"
        />
      </el-col>
      <el-col :span="12">
        <ChartWidget
          title="签到统计"
          :data="checkinChartData"
          :height="350"
          default-type="pie"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>技能分布</span>
          </template>
          <ChartWidget
            title=""
            :data="skillDistributionData"
            :height="300"
            default-type="pie"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>组织贡献排名</span>
          </template>
          <el-table :data="organizationRanking" max-height="300">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="name" label="组织" />
            <el-table-column prop="volunteerCount" label="志愿者数" width="100" />
            <el-table-column prop="serviceHours" label="服务时长" width="100">
              <template #default="{ row }">{{ row.serviceHours }}h</template>
            </el-table-column>
            <el-table-column label="贡献率" width="150">
              <template #default="{ row }">
                <el-progress :percentage="row.contributionRate" :stroke-width="6" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px">
      <template #header>
        <div class="drill-header">
          <span>数据钻取</span>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-for="item in drillPath" :key="item.key">
              {{ item.label }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
      </template>
      <el-table :data="drillData" @row-click="handleDrillDown">
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="count" label="数量" width="100" />
        <el-table-column prop="rate" label="比率" width="100">
          <template #default="{ row }">{{ row.rate }}%</template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default>
            <el-button type="primary" text size="small">钻取</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import MetricCard from '@/components/common/MetricCard.vue'
import ChartWidget from '@/components/common/ChartWidget.vue'
import { useVolunteerStore } from '@/stores'
import { usePositionStore } from '@/stores'
import { useCheckinStore } from '@/stores'
import type { ChartData } from '@/types'

const volunteerStore = useVolunteerStore()
const positionStore = usePositionStore()
const checkinStore = useCheckinStore()

const dateRange = ref<[Date, Date]>([
  dayjs().subtract(30, 'day').toDate(),
  dayjs().toDate(),
])

const drillPath = ref([{ key: 'root', label: '全部' }])

const matchRate = ref(78)
const checkinRate = ref(92)
const absentRate = ref(8)
const avgServiceHours = ref(24)

const matchRateTrend = ref<'up' | 'down' | 'stable'>('up')
const checkinRateTrend = ref<'up' | 'down' | 'stable'>('up')
const absentRateTrend = ref<'up' | 'down' | 'stable'>('down')

const matchRateChartData = computed<ChartData>(() => ({
  labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  datasets: [
    {
      label: '匹配率',
      data: [72, 75, 78, 76, 80, 82, 78],
      backgroundColor: '#409eff',
    },
  ],
}))

const checkinChartData = computed<ChartData>(() => ({
  labels: ['正常签到', '迟到', '早退', '缺席'],
  datasets: [
    {
      label: '签到统计',
      data: [85, 5, 3, 7],
      backgroundColor: ['#67c23a', '#e6a23c', '#f56c6c', '#909399'],
    },
  ],
}))

const skillDistributionData = computed<ChartData>(() => ({
  labels: ['医疗急救', '心理辅导', '物资搬运', '活动组织', '宣传推广', '技术支持'],
  datasets: [
    {
      label: '技能分布',
      data: [25, 18, 30, 22, 15, 10],
      backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#b37feb'],
    },
  ],
}))

const organizationRanking = computed(() => [
  { name: '红十字会', volunteerCount: 45, serviceHours: 1200, contributionRate: 28 },
  { name: '青年志愿者协会', volunteerCount: 38, serviceHours: 980, contributionRate: 22 },
  { name: '社区服务中心', volunteerCount: 32, serviceHours: 850, contributionRate: 19 },
  { name: '环保志愿者联盟', volunteerCount: 28, serviceHours: 720, contributionRate: 16 },
  { name: '教育志愿者协会', volunteerCount: 22, serviceHours: 580, contributionRate: 13 },
])

const drillData = computed(() => [
  { name: '技能匹配', count: 156, rate: 78 },
  { name: '出勤记录', count: 180, rate: 92 },
  { name: '服务时长', count: 4500, rate: 85 },
  { name: '异常事件', count: 12, rate: 5 },
])

function refreshData() {
  // Refresh analytics data
}

function handleDrillDown(row: { name: string }) {
  drillPath.value.push({ key: row.name, label: row.name })
}

onMounted(async () => {
  await volunteerStore.fetchVolunteers()
  await positionStore.fetchPositions()
  await checkinStore.fetchCheckins()
})
</script>

<style lang="scss" scoped>
.analytics-page {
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

.metrics-row {
  margin-bottom: 16px;
}

.drill-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

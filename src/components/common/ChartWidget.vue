<template>
  <div class="chart-widget">
    <div class="chart-header">
      <h3 class="chart-title">{{ title }}</h3>
      <div class="chart-actions">
        <el-button-group>
          <el-button
            v-for="type in chartTypes"
            :key="type.value"
            :type="currentType === type.value ? 'primary' : 'default'"
            size="small"
            @click="changeChartType(type.value)"
          >
            {{ type.label }}
          </el-button>
        </el-button-group>
        <el-button :icon="Download" size="small" @click="exportChart">导出</el-button>
      </div>
    </div>
    <div ref="chartRef" class="chart-container" :style="{ height: height + 'px' }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { Download } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import type { ChartData } from '@/types'

interface Props {
  title: string
  data: ChartData
  height?: number
  defaultType?: 'bar' | 'line' | 'pie'
}

const props = withDefaults(defineProps<Props>(), {
  height: 300,
  defaultType: 'bar',
})

const chartRef = ref<HTMLElement>()
const currentType = ref(props.defaultType)
let chartInstance: echarts.ECharts | null = null

const chartTypes = [
  { label: '柱状图', value: 'bar' as const },
  { label: '折线图', value: 'line' as const },
  { label: '饼图', value: 'pie' as const },
]

function buildOption(): EChartsOption {
  const { labels, datasets } = props.data

  if (currentType.value === 'pie') {
    return {
      tooltip: { trigger: 'item' },
      legend: { bottom: 10 },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          data: labels.map((label, index) => ({
            name: label,
            value: datasets[0]?.data[index] || 0,
          })),
        },
      ],
    }
  }

  return {
    tooltip: { trigger: 'axis' },
    legend: { data: datasets.map((d) => d.label) },
    xAxis: { type: 'category', data: labels },
    yAxis: { type: 'value' },
    series: datasets.map((dataset) => ({
      name: dataset.label,
      type: currentType.value,
      data: dataset.data,
      smooth: currentType.value === 'line',
      itemStyle: {
        color: dataset.backgroundColor,
      },
    })) as unknown as echarts.SeriesOption[],
  }
}

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(buildOption())
}

function updateChart() {
  if (chartInstance) {
    chartInstance.setOption(buildOption())
  }
}

function changeChartType(type: 'bar' | 'line' | 'pie') {
  currentType.value = type
  updateChart()
}

function exportChart() {
  if (chartInstance) {
    const url = chartInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#fff',
    })
    const a = document.createElement('a')
    a.href = url
    a.download = `${props.title}.png`
    a.click()
  }
}

function handleResize() {
  chartInstance?.resize()
}

watch(() => props.data, updateChart, { deep: true })

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.chart-widget {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.chart-actions {
  display: flex;
  gap: 8px;
}

.chart-container {
  width: 100%;
}
</style>

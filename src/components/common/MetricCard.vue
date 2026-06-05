<template>
  <div class="metric-card" :class="[color, size]">
    <div class="icon-wrapper" v-if="icon">
      <el-icon :size="iconSize">
        <component :is="icon" />
      </el-icon>
    </div>
    <div class="content">
      <div class="title">{{ title }}</div>
      <div class="value-wrapper">
        <span class="value">{{ formattedValue }}</span>
        <span class="unit" v-if="unit">{{ unit }}</span>
        <div class="trend" v-if="trend" :class="trend">
          <el-icon>
            <component :is="trendIcon" />
          </el-icon>
          <span>{{ Math.abs(trendValue || 0) }}%</span>
        </div>
      </div>
      <div class="description" v-if="description">{{ description }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { TrendCharts, CaretTop, CaretBottom, Minus } from '@element-plus/icons-vue'
import type { Component } from 'vue'

interface Props {
  title: string
  value: number | string
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
  icon?: Component | string
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'small' | 'default' | 'large'
  description?: string
  precision?: number
}

const props = withDefaults(defineProps<Props>(), {
  color: 'primary',
  size: 'default',
  precision: 0,
})

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toFixed(props.precision)
  }
  return props.value
})

const iconSize = computed(() => {
  const sizes = { small: 24, default: 32, large: 40 }
  return sizes[props.size]
})

const trendIcon = computed(() => {
  const icons = { up: CaretTop, down: CaretBottom, stable: Minus }
  return props.trend ? icons[props.trend] : TrendCharts
})
</script>

<style lang="scss" scoped>
.metric-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;

  &.small {
    padding: 12px;
  }

  &.large {
    padding: 20px;
  }
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 8px;

  .primary & {
    background: #ecf5ff;
    color: #409eff;
  }

  .success & {
    background: #f0f9eb;
    color: #67c23a;
  }

  .warning & {
    background: #fdf6ec;
    color: #e6a23c;
  }

  .danger & {
    background: #fef0f0;
    color: #f56c6c;
  }

  .info & {
    background: #f4f4f5;
    color: #909399;
  }
}

.content {
  flex: 1;
}

.title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.value-wrapper {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;

  .small & {
    font-size: 20px;
  }

  .large & {
    font-size: 28px;
  }
}

.unit {
  font-size: 14px;
  color: #909399;
}

.trend {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  margin-left: 8px;

  &.up {
    color: #67c23a;
  }

  &.down {
    color: #f56c6c;
  }

  &.stable {
    color: #909399;
  }
}

.description {
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 4px;
}
</style>

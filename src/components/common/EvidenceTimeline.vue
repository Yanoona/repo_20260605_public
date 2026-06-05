<template>
  <div class="evidence-timeline">
    <el-timeline>
      <el-timeline-item
        v-for="event in events"
        :key="event.id"
        :timestamp="formatTime(event.operateTime)"
        :type="getTimelineType(event.type)"
        :icon="getTimelineIcon(event.type)"
        placement="top"
      >
        <div class="timeline-content">
          <div class="event-header">
            <span class="event-title">{{ event.title }}</span>
            <span class="event-operator">{{ event.operator }}</span>
          </div>
          <div class="event-description">{{ event.description }}</div>
          <div v-if="event.attachments && event.attachments.length > 0" class="event-attachments">
            <el-tag v-for="file in event.attachments" :key="file" size="small">
              {{ file }}
            </el-tag>
          </div>
          <div v-if="event.extra" class="event-extra">
            <template v-for="(value, key) in event.extra" :key="key">
              <span class="extra-item">
                <strong>{{ key }}:</strong> {{ value }}
              </span>
            </template>
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import {
  CirclePlus,
  Edit,
  Refresh,
  Finished,
  DocumentChecked,
  UserFilled,
  ChatDotSquare,
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import type { TimelineEvent } from '@/types'

interface Props {
  events: TimelineEvent[]
}

defineProps<Props>()

function formatTime(time: string): string {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

function getTimelineType(type: TimelineEvent['type']): string {
  const typeMap: Record<string, string> = {
    create: 'primary',
    update: 'warning',
    status_change: 'success',
    checkin: 'success',
    checkout: 'info',
    assign: 'primary',
    review: 'warning',
    comment: '',
  }
  return typeMap[type] || ''
}

function getTimelineIcon(type: TimelineEvent['type']) {
  const iconMap: Record<string, typeof CirclePlus> = {
    create: CirclePlus,
    update: Edit,
    status_change: Refresh,
    checkin: Finished,
    checkout: DocumentChecked,
    assign: UserFilled,
    review: DocumentChecked,
    comment: ChatDotSquare,
  }
  const icon = iconMap[type]
  return icon ? h(icon) : undefined
}
</script>

<style lang="scss" scoped>
.evidence-timeline {
  padding: 16px;
}

.timeline-content {
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.event-title {
  font-weight: 600;
  color: #303133;
}

.event-operator {
  font-size: 12px;
  color: #909399;
}

.event-description {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.event-attachments {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.event-extra {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: #909399;
}

.extra-item {
  strong {
    color: #606266;
  }
}
</style>

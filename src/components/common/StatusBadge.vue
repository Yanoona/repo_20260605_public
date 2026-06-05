<template>
  <div class="status-badge" :class="[status, size]">
    <el-icon v-if="showIcon" class="icon">
      <component :is="statusIcon" />
    </el-icon>
    <span class="text">{{ displayText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  Edit,
  Clock,
  Document,
  CircleCheck,
  Box,
  CircleClose,
  User,
  Warning,
  Calendar,
  Finished,
} from '@element-plus/icons-vue'
import type { EntityStatus } from '@/types'

interface Props {
  status: EntityStatus | string
  text?: string
  size?: 'small' | 'default' | 'large'
  showIcon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'default',
  showIcon: true,
})

const statusMap: Record<string, { label: string; icon: typeof Edit }> = {
  draft: { label: '草稿', icon: Edit },
  pending_review: { label: '待复核', icon: Clock },
  pending_supplement: { label: '待补充', icon: Document },
  confirmed: { label: '已确认', icon: CircleCheck },
  archived: { label: '已归档', icon: Box },
  rejected: { label: '已驳回', icon: CircleClose },
  active: { label: '活跃', icon: User },
  inactive: { label: '未激活', icon: Document },
  suspended: { label: '暂停', icon: Warning },
  planning: { label: '计划中', icon: Edit },
  recruiting: { label: '招募中', icon: User },
  ongoing: { label: '进行中', icon: Calendar },
  completed: { label: '已完成', icon: Finished },
  cancelled: { label: '已取消', icon: CircleClose },
}

const displayText = computed(() => props.text || statusMap[props.status]?.label || props.status)

const statusIcon = computed(() => statusMap[props.status]?.icon || Document)
</script>

<style lang="scss" scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;

  &.small {
    padding: 1px 6px;
    font-size: 11px;
  }

  &.large {
    padding: 4px 12px;
    font-size: 14px;
  }

  .icon {
    font-size: 1em;
  }

  &.draft,
  &.planning {
    background: #f4f4f5;
    color: #909399;
  }

  &.pending_review,
  &.pending_supplement,
  &.recruiting {
    background: #fdf6ec;
    color: #e6a23c;
  }

  &.confirmed,
  &.active,
  &.completed,
  &.ongoing {
    background: #f0f9eb;
    color: #67c23a;
  }

  &.archived,
  &.inactive {
    background: #f4f4f5;
    color: #c0c4cc;
  }

  &.rejected,
  &.cancelled,
  &.suspended {
    background: #fef0f0;
    color: #f56c6c;
  }
}
</style>

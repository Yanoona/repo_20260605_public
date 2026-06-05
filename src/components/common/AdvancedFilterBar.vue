<template>
  <div class="advanced-filter-bar">
    <div class="filter-row">
      <el-input
        v-model="keyword"
        placeholder="关键词搜索"
        prefix-icon="Search"
        clearable
        class="keyword-input"
        @input="handleKeywordChange"
      />
      <el-select
        v-for="filter in quickFilters"
        :key="filter.field"
        v-model="filterValues[filter.field]"
        :placeholder="filter.label"
        clearable
        class="filter-select"
        @change="handleFilterChange"
      >
        <el-option
          v-for="option in filter.options"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
      <el-date-picker
        v-if="showDateRange"
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        class="date-picker"
        @change="handleDateChange"
      />
      <el-button :icon="Refresh" @click="handleReset">重置</el-button>
    </div>
    <div v-if="activeFilters.length > 0" class="active-filters">
      <span class="label">已选条件：</span>
      <el-tag
        v-for="filter in activeFilters"
        :key="filter.field"
        closable
        @close="removeFilter(filter.field)"
      >
        {{ filter.label }}: {{ filter.displayValue }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { FilterCondition } from '@/types'

interface QuickFilter {
  field: string
  label: string
  options: { label: string; value: string | number }[]
}

interface Props {
  quickFilters?: QuickFilter[]
  showDateRange?: boolean
  modelValue?: FilterCondition[]
}

interface Emits {
  (e: 'update:modelValue', value: FilterCondition[]): void
  (e: 'change', value: FilterCondition[]): void
}

const props = withDefaults(defineProps<Props>(), {
  quickFilters: () => [],
  showDateRange: false,
  modelValue: () => [],
})

const emit = defineEmits<Emits>()

const keyword = ref('')
const filterValues = ref<Record<string, string | number | undefined>>({})
const dateRange = ref<[Date, Date] | null>(null)

const activeFilters = computed(() => {
  const filters: { field: string; label: string; displayValue: string }[] = []

  if (keyword.value) {
    filters.push({ field: 'keyword', label: '关键词', displayValue: keyword.value })
  }

  for (const filter of props.quickFilters) {
    const value = filterValues.value[filter.field]
    if (value !== undefined && value !== '') {
      const option = filter.options.find((o) => o.value === value)
      filters.push({
        field: filter.field,
        label: filter.label,
        displayValue: option?.label || String(value),
      })
    }
  }

  if (dateRange.value) {
    filters.push({
      field: 'dateRange',
      label: '日期范围',
      displayValue: `${dateRange.value[0].toLocaleDateString()} - ${dateRange.value[1].toLocaleDateString()}`,
    })
  }

  return filters
})

function buildFilters(): FilterCondition[] {
  const filters: FilterCondition[] = []

  if (keyword.value) {
    filters.push({ field: 'keyword', operator: 'contains', value: keyword.value })
  }

  for (const [field, value] of Object.entries(filterValues.value)) {
    if (value !== undefined && value !== '') {
      filters.push({ field, operator: 'eq', value })
    }
  }

  if (dateRange.value) {
    filters.push({
      field: 'dateRange',
      operator: 'between',
      value: [dateRange.value[0].toISOString(), dateRange.value[1].toISOString()],
    })
  }

  return filters
}

function handleKeywordChange() {
  const filters = buildFilters()
  emit('update:modelValue', filters)
  emit('change', filters)
}

function handleFilterChange() {
  const filters = buildFilters()
  emit('update:modelValue', filters)
  emit('change', filters)
}

function handleDateChange() {
  const filters = buildFilters()
  emit('update:modelValue', filters)
  emit('change', filters)
}

function handleReset() {
  keyword.value = ''
  filterValues.value = {}
  dateRange.value = null
  emit('update:modelValue', [])
  emit('change', [])
}

function removeFilter(field: string) {
  if (field === 'keyword') {
    keyword.value = ''
  } else if (field === 'dateRange') {
    dateRange.value = null
  } else {
    filterValues.value[field] = undefined
  }
  handleFilterChange()
}

watch(
  () => props.modelValue,
  (newFilters) => {
    for (const filter of newFilters) {
      if (filter.field === 'keyword') {
        keyword.value = String(filter.value)
      } else if (filter.field === 'dateRange') {
        // Handle date range
      } else {
        filterValues.value[filter.field] = filter.value as string | number
      }
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.advanced-filter-bar {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.keyword-input {
  width: 200px;
}

.filter-select {
  width: 150px;
}

.date-picker {
  width: 260px;
}

.active-filters {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  .label {
    color: #909399;
    font-size: 14px;
  }
}
</style>

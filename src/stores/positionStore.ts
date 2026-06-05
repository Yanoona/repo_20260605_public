import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ActivityPosition, ListQuery, ActivityStatus } from '@/types'
import * as positionService from '@/services/positionService'

export const usePositionStore = defineStore('position', () => {
  const positions = ref<ActivityPosition[]>([])
  const currentPosition = ref<ActivityPosition | null>(null)
  const loading = ref(false)
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(20)

  const selectedIds = ref<string[]>([])
  const filters = ref<ListQuery['filters']>([])

  const urgentPositions = computed(() =>
    positions.value.filter((p) => p.urgencyLevel >= 3 || p.priority === 'critical')
  )

  const shortagePositions = computed(() =>
    positions.value.filter((p) => p.assignedCount < p.requiredCount)
  )

  async function fetchPositions(query?: ListQuery) {
    loading.value = true
    try {
      const result = await positionService.getPositions({
        ...query,
        filters: filters.value,
        pagination: {
          page: page.value,
          pageSize: pageSize.value,
          total: total.value,
        },
      })
      positions.value = result.data
      total.value = result.total
      page.value = result.page
      pageSize.value = result.pageSize
    } finally {
      loading.value = false
    }
  }

  async function fetchPositionById(id: string) {
    loading.value = true
    try {
      currentPosition.value = await positionService.getPositionById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createPosition(data: Partial<ActivityPosition>) {
    const position = await positionService.createPosition(data)
    positions.value.unshift(position)
    total.value++
    return position
  }

  async function updatePosition(id: string, data: Partial<ActivityPosition>) {
    const position = await positionService.updatePosition(id, data)
    const index = positions.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      positions.value[index] = position
    }
    if (currentPosition.value?.id === id) {
      currentPosition.value = position
    }
    return position
  }

  async function deletePosition(id: string) {
    await positionService.deletePosition(id)
    positions.value = positions.value.filter((p) => p.id !== id)
    total.value--
  }

  async function batchUpdateStatus(ids: string[], status: ActivityStatus) {
    const updated: ActivityPosition[] = []
    for (const id of ids) {
      const position = await positionService.updatePosition(id, { status })
      updated.push(position)
      const index = positions.value.findIndex((p) => p.id === id)
      if (index !== -1) {
        positions.value[index] = position
      }
    }
    return updated
  }

  function selectPosition(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselectPosition(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  return {
    positions,
    currentPosition,
    loading,
    total,
    page,
    pageSize,
    selectedIds,
    filters,
    urgentPositions,
    shortagePositions,
    fetchPositions,
    fetchPositionById,
    createPosition,
    updatePosition,
    deletePosition,
    batchUpdateStatus,
    selectPosition,
    deselectPosition,
    clearSelection,
  }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CheckinRecord, ListQuery } from '@/types'
import * as checkinService from '@/services/checkinService'

export const useCheckinStore = defineStore('checkin', () => {
  const checkins = ref<CheckinRecord[]>([])
  const currentCheckin = ref<CheckinRecord | null>(null)
  const loading = ref(false)
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(20)

  const selectedIds = ref<string[]>([])

  const pendingReview = computed(() =>
    checkins.value.filter((c) => c.status === 'pending_review')
  )

  const lateCheckins = computed(() => checkins.value.filter((c) => c.isLate))

  const earlyLeaveCheckins = computed(() => checkins.value.filter((c) => c.isEarlyLeave))

  async function fetchCheckins(query?: ListQuery) {
    loading.value = true
    try {
      const result = await checkinService.getCheckinRecords({
        ...query,
        pagination: {
          page: page.value,
          pageSize: pageSize.value,
          total: total.value,
        },
      })
      checkins.value = result.data
      total.value = result.total
      page.value = result.page
      pageSize.value = result.pageSize
    } finally {
      loading.value = false
    }
  }

  async function fetchCheckinById(id: string) {
    loading.value = true
    try {
      currentCheckin.value = await checkinService.getCheckinById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createCheckin(data: Partial<CheckinRecord>) {
    const checkin = await checkinService.createCheckin(data)
    checkins.value.unshift(checkin)
    total.value++
    return checkin
  }

  async function updateCheckin(id: string, data: Partial<CheckinRecord>) {
    const checkin = await checkinService.updateCheckin(id, data)
    const index = checkins.value.findIndex((c) => c.id === id)
    if (index !== -1) {
      checkins.value[index] = checkin
    }
    if (currentCheckin.value?.id === id) {
      currentCheckin.value = checkin
    }
    return checkin
  }

  async function deleteCheckin(id: string) {
    await checkinService.deleteCheckin(id)
    checkins.value = checkins.value.filter((c) => c.id !== id)
    total.value--
  }

  async function approveCheckin(id: string, reviewer: string, remark?: string) {
    return updateCheckin(id, {
      status: 'confirmed',
      reviewer,
      reviewTime: new Date().toISOString(),
      reviewRemark: remark,
    })
  }

  async function rejectCheckin(id: string, reviewer: string, remark: string) {
    return updateCheckin(id, {
      status: 'rejected',
      reviewer,
      reviewTime: new Date().toISOString(),
      reviewRemark: remark,
    })
  }

  function selectCheckin(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function clearSelection() {
    selectedIds.value = []
  }

  return {
    checkins,
    currentCheckin,
    loading,
    total,
    page,
    pageSize,
    selectedIds,
    pendingReview,
    lateCheckins,
    earlyLeaveCheckins,
    fetchCheckins,
    fetchCheckinById,
    createCheckin,
    updateCheckin,
    deleteCheckin,
    approveCheckin,
    rejectCheckin,
    selectCheckin,
    clearSelection,
  }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Volunteer, ListQuery, EntityStatus } from '@/types'
import * as volunteerService from '@/services/volunteerService'

export const useVolunteerStore = defineStore('volunteer', () => {
  const volunteers = ref<Volunteer[]>([])
  const currentVolunteer = ref<Volunteer | null>(null)
  const loading = ref(false)
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(20)

  const selectedIds = ref<string[]>([])
  const filters = ref<ListQuery['filters']>([])
  const keyword = ref('')

  const selectedVolunteers = computed(() =>
    volunteers.value.filter((v) => selectedIds.value.includes(v.id))
  )

  const hasSelection = computed(() => selectedIds.value.length > 0)

  async function fetchVolunteers(query?: ListQuery) {
    loading.value = true
    try {
      const result = await volunteerService.getVolunteers({
        ...query,
        filters: filters.value,
        keyword: keyword.value,
        pagination: {
          page: page.value,
          pageSize: pageSize.value,
          total: total.value,
        },
      })
      volunteers.value = result.data
      total.value = result.total
      page.value = result.page
      pageSize.value = result.pageSize
    } finally {
      loading.value = false
    }
  }

  async function fetchVolunteerById(id: string) {
    loading.value = true
    try {
      currentVolunteer.value = await volunteerService.getVolunteerById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createVolunteer(data: Partial<Volunteer>) {
    const volunteer = await volunteerService.createVolunteer(data)
    volunteers.value.unshift(volunteer)
    total.value++
    return volunteer
  }

  async function updateVolunteer(id: string, data: Partial<Volunteer>) {
    const volunteer = await volunteerService.updateVolunteer(id, data)
    const index = volunteers.value.findIndex((v) => v.id === id)
    if (index !== -1) {
      volunteers.value[index] = volunteer
    }
    if (currentVolunteer.value?.id === id) {
      currentVolunteer.value = volunteer
    }
    return volunteer
  }

  async function deleteVolunteer(id: string) {
    await volunteerService.deleteVolunteer(id)
    volunteers.value = volunteers.value.filter((v) => v.id !== id)
    total.value--
    if (currentVolunteer.value?.id === id) {
      currentVolunteer.value = null
    }
  }

  async function batchUpdateStatus(ids: string[], status: EntityStatus) {
    const updated = await volunteerService.batchUpdateVolunteerStatus(ids, status)
    for (const volunteer of updated) {
      const index = volunteers.value.findIndex((v) => v.id === volunteer.id)
      if (index !== -1) {
        volunteers.value[index] = volunteer
      }
    }
    return updated
  }

  function setFilters(newFilters: ListQuery['filters']) {
    filters.value = newFilters
  }

  function setKeyword(newKeyword: string) {
    keyword.value = newKeyword
  }

  function setPage(newPage: number) {
    page.value = newPage
  }

  function setPageSize(newPageSize: number) {
    pageSize.value = newPageSize
  }

  function selectVolunteer(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselectVolunteer(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function toggleSelection(id: string) {
    if (selectedIds.value.includes(id)) {
      deselectVolunteer(id)
    } else {
      selectVolunteer(id)
    }
  }

  function selectAll() {
    selectedIds.value = volunteers.value.map((v) => v.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function clearFilters() {
    filters.value = []
    keyword.value = ''
  }

  return {
    volunteers,
    currentVolunteer,
    loading,
    total,
    page,
    pageSize,
    selectedIds,
    filters,
    keyword,
    selectedVolunteers,
    hasSelection,
    fetchVolunteers,
    fetchVolunteerById,
    createVolunteer,
    updateVolunteer,
    deleteVolunteer,
    batchUpdateStatus,
    setFilters,
    setKeyword,
    setPage,
    setPageSize,
    selectVolunteer,
    deselectVolunteer,
    toggleSelection,
    selectAll,
    clearSelection,
    clearFilters,
  }
})

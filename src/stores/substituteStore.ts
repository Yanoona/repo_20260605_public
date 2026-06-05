import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SubstituteQueue, ListQuery } from '@/types'
import * as substituteService from '@/services/substituteService'

export const useSubstituteStore = defineStore('substitute', () => {
  const substitutes = ref<SubstituteQueue[]>([])
  const currentSubstitute = ref<SubstituteQueue | null>(null)
  const loading = ref(false)
  const total = ref(0)

  const activeSubstitutes = computed(() =>
    substitutes.value.filter((s) => s.isActive && !s.matchedPositionId)
  )

  const matchedSubstitutes = computed(() =>
    substitutes.value.filter((s) => s.matchedPositionId)
  )

  async function fetchSubstitutes(query?: ListQuery) {
    loading.value = true
    try {
      const result = await substituteService.getSubstitutes(query)
      substitutes.value = result.data
      total.value = result.total
    } finally {
      loading.value = false
    }
  }

  async function fetchSubstituteById(id: string) {
    loading.value = true
    try {
      currentSubstitute.value = await substituteService.getSubstituteById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createSubstitute(data: Partial<SubstituteQueue>) {
    const substitute = await substituteService.createSubstitute(data)
    substitutes.value.unshift(substitute)
    total.value++
    return substitute
  }

  async function updateSubstitute(id: string, data: Partial<SubstituteQueue>) {
    const substitute = await substituteService.updateSubstitute(id, data)
    const index = substitutes.value.findIndex((s) => s.id === id)
    if (index !== -1) {
      substitutes.value[index] = substitute
    }
    if (currentSubstitute.value?.id === id) {
      currentSubstitute.value = substitute
    }
    return substitute
  }

  async function deleteSubstitute(id: string) {
    await substituteService.deleteSubstitute(id)
    substitutes.value = substitutes.value.filter((s) => s.id !== id)
    total.value--
  }

  async function matchSubstitute(id: string, positionId: string) {
    const substitute = await substituteService.matchSubstitute(id, positionId)
    const index = substitutes.value.findIndex((s) => s.id === id)
    if (index !== -1) {
      substitutes.value[index] = substitute
    }
    return substitute
  }

  return {
    substitutes,
    currentSubstitute,
    loading,
    total,
    activeSubstitutes,
    matchedSubstitutes,
    fetchSubstitutes,
    fetchSubstituteById,
    createSubstitute,
    updateSubstitute,
    deleteSubstitute,
    matchSubstitute,
  }
})

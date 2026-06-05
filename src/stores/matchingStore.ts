import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MatchingSuggestion, Volunteer, ActivityPosition } from '@/types'
import * as matchingService from '@/services/matchingService'

export const useMatchingStore = defineStore('matching', () => {
  const suggestions = ref<MatchingSuggestion[]>([])
  const loading = ref(false)
  const selectedVolunteer = ref<Volunteer | null>(null)
  const selectedPosition = ref<ActivityPosition | null>(null)

  const topSuggestions = computed(() => suggestions.value.slice(0, 10))

  const highScoreSuggestions = computed(() =>
    suggestions.value.filter((s) => s.totalScore >= 0.8)
  )

  const riskSuggestions = computed(() =>
    suggestions.value.filter((s) => s.riskFactors.length > 0)
  )

  async function generateSuggestions(volunteers: Volunteer[], positions: ActivityPosition[]) {
    loading.value = true
    try {
      suggestions.value = await matchingService.generateMatchingSuggestions(volunteers, positions)
    } finally {
      loading.value = false
    }
  }

  async function getTopMatchingForVolunteer(volunteer: Volunteer, limit?: number) {
    loading.value = true
    try {
      const result = await matchingService.getTopMatchingSuggestions(volunteer, limit)
      return result
    } finally {
      loading.value = false
    }
  }

  async function calculateScore(volunteer: Volunteer, position: ActivityPosition) {
    return matchingService.calculateMatchingScore(volunteer, position)
  }

  function setSelectedVolunteer(volunteer: Volunteer | null) {
    selectedVolunteer.value = volunteer
  }

  function setSelectedPosition(position: ActivityPosition | null) {
    selectedPosition.value = position
  }

  function clearSuggestions() {
    suggestions.value = []
  }

  return {
    suggestions,
    loading,
    selectedVolunteer,
    selectedPosition,
    topSuggestions,
    highScoreSuggestions,
    riskSuggestions,
    generateSuggestions,
    getTopMatchingForVolunteer,
    calculateScore,
    setSelectedVolunteer,
    setSelectedPosition,
    clearSuggestions,
  }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ExceptionEvent, ListQuery } from '@/types'
import * as exceptionService from '@/services/exceptionService'

export const useExceptionStore = defineStore('exception', () => {
  const exceptions = ref<ExceptionEvent[]>([])
  const currentException = ref<ExceptionEvent | null>(null)
  const loading = ref(false)
  const total = ref(0)

  const unresolvedExceptions = computed(() =>
    exceptions.value.filter(
      (e) => e.status === 'pending_review' || e.status === 'pending_supplement'
    )
  )

  const criticalExceptions = computed(() =>
    exceptions.value.filter((e) => e.severity === 'critical')
  )

  const exceptionsByType = computed(() => {
    const grouped: Record<string, ExceptionEvent[]> = {}
    for (const exception of exceptions.value) {
      if (!grouped[exception.eventType]) {
        grouped[exception.eventType] = []
      }
      grouped[exception.eventType].push(exception)
    }
    return grouped
  })

  async function fetchExceptions(query?: ListQuery) {
    loading.value = true
    try {
      const result = await exceptionService.getExceptions(query)
      exceptions.value = result.data
      total.value = result.total
    } finally {
      loading.value = false
    }
  }

  async function fetchExceptionById(id: string) {
    loading.value = true
    try {
      currentException.value = await exceptionService.getExceptionById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createException(data: Partial<ExceptionEvent>) {
    const exception = await exceptionService.createException(data)
    exceptions.value.unshift(exception)
    total.value++
    return exception
  }

  async function updateException(id: string, data: Partial<ExceptionEvent>) {
    const exception = await exceptionService.updateException(id, data)
    const index = exceptions.value.findIndex((e) => e.id === id)
    if (index !== -1) {
      exceptions.value[index] = exception
    }
    if (currentException.value?.id === id) {
      currentException.value = exception
    }
    return exception
  }

  async function resolveException(id: string, resolvedBy: string, resolution: string) {
    const exception = await exceptionService.resolveException(id, resolvedBy, resolution)
    const index = exceptions.value.findIndex((e) => e.id === id)
    if (index !== -1) {
      exceptions.value[index] = exception
    }
    return exception
  }

  async function assignException(id: string, assignedTo: string) {
    return updateException(id, {
      assignedTo,
      assignedTime: new Date().toISOString(),
    })
  }

  return {
    exceptions,
    currentException,
    loading,
    total,
    unresolvedExceptions,
    criticalExceptions,
    exceptionsByType,
    fetchExceptions,
    fetchExceptionById,
    createException,
    updateException,
    resolveException,
    assignException,
  }
})

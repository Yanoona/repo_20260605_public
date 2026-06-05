import { ref, watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export function useDraft<T extends Record<string, unknown>>(
  entityType: string,
  initialData: T
) {
  const drafts = useLocalStorage<Record<string, T>>('drafts', {})

  const draftKey = `${entityType}-${initialData.id || 'new'}`
  const data = ref<T>(drafts.value[draftKey] || initialData)
  const hasDraft = ref(false)

  function saveDraft() {
    drafts.value[draftKey] = { ...data.value }
    hasDraft.value = true
  }

  function clearDraft() {
    delete drafts.value[draftKey]
    hasDraft.value = false
  }

  function restoreDraft() {
    if (drafts.value[draftKey]) {
      data.value = { ...drafts.value[draftKey] }
    }
  }

  watch(
    data,
    () => {
      hasDraft.value = !!drafts.value[draftKey]
    },
    { deep: true }
  )

  return {
    data,
    hasDraft,
    saveDraft,
    clearDraft,
    restoreDraft,
  }
}

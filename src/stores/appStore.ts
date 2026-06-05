import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RecentOperation, DraftData, BatchSelection } from '@/types'
import { useLocalStorage } from '@vueuse/core'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = useLocalStorage('sidebar-collapsed', false)
  const commandPaletteVisible = ref(false)
  const shortcutHelpVisible = ref(false)

  const recentOperations = useLocalStorage<RecentOperation[]>('recent-operations', [])
  const drafts = useLocalStorage<DraftData[]>('drafts', [])

  const batchSelections = ref<Map<string, BatchSelection>>(new Map())

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function showCommandPalette() {
    commandPaletteVisible.value = true
  }

  function hideCommandPalette() {
    commandPaletteVisible.value = false
  }

  function showShortcutHelp() {
    shortcutHelpVisible.value = true
  }

  function hideShortcutHelp() {
    shortcutHelpVisible.value = false
  }

  function addRecentOperation(operation: Omit<RecentOperation, 'id' | 'operateTime'>) {
    const newOperation: RecentOperation = {
      ...operation,
      id: crypto.randomUUID(),
      operateTime: new Date().toISOString(),
    }

    recentOperations.value = [
      newOperation,
      ...recentOperations.value.filter(
        (op) => !(op.entityType === operation.entityType && op.entityId === operation.entityId)
      ),
    ].slice(0, 20)
  }

  function clearRecentOperations() {
    recentOperations.value = []
  }

  function saveDraft(entityType: string, data: Record<string, unknown>) {
    const existingIndex = drafts.value.findIndex(
      (d) => d.entityType === entityType && d.data.id === data.id
    )

    const draft: DraftData = {
      id: crypto.randomUUID(),
      entityType,
      data,
      createdAt: existingIndex !== -1 ? drafts.value[existingIndex].createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    if (existingIndex !== -1) {
      drafts.value[existingIndex] = draft
    } else {
      drafts.value.push(draft)
    }
  }

  function getDraft(entityType: string, entityId?: string): DraftData | undefined {
    return drafts.value.find(
      (d) => d.entityType === entityType && (entityId ? d.data.id === entityId : true)
    )
  }

  function clearDraft(entityType: string, entityId?: string) {
    drafts.value = drafts.value.filter(
      (d) => !(d.entityType === entityType && (entityId ? d.data.id === entityId : true))
    )
  }

  function clearAllDrafts() {
    drafts.value = []
  }

  function setBatchSelection(entityType: string, selection: BatchSelection) {
    batchSelections.value.set(entityType, selection)
  }

  function getBatchSelection(entityType: string): BatchSelection | undefined {
    return batchSelections.value.get(entityType)
  }

  function clearBatchSelection(entityType: string) {
    batchSelections.value.delete(entityType)
  }

  return {
    sidebarCollapsed,
    commandPaletteVisible,
    shortcutHelpVisible,
    recentOperations,
    drafts,
    batchSelections,
    toggleSidebar,
    showCommandPalette,
    hideCommandPalette,
    showShortcutHelp,
    hideShortcutHelp,
    addRecentOperation,
    clearRecentOperations,
    saveDraft,
    getDraft,
    clearDraft,
    clearAllDrafts,
    setBatchSelection,
    getBatchSelection,
    clearBatchSelection,
  }
})

import { ref, computed } from 'vue'
import type { Ref } from 'vue'

export function useSelection<T extends { id: string }>(items: Ref<T[]>) {
  const selectedIds = ref<string[]>([])

  const selectedItems = computed(() =>
    items.value.filter((item) => selectedIds.value.includes(item.id))
  )

  const hasSelection = computed(() => selectedIds.value.length > 0)

  const isAllSelected = computed(
    () => items.value.length > 0 && selectedIds.value.length === items.value.length
  )

  const isIndeterminate = computed(
    () => selectedIds.value.length > 0 && selectedIds.value.length < items.value.length
  )

  function select(id: string) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  }

  function deselect(id: string) {
    selectedIds.value = selectedIds.value.filter((i) => i !== id)
  }

  function toggle(id: string) {
    if (selectedIds.value.includes(id)) {
      deselect(id)
    } else {
      select(id)
    }
  }

  function selectAll() {
    selectedIds.value = items.value.map((item) => item.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function isSelected(id: string): boolean {
    return selectedIds.value.includes(id)
  }

  return {
    selectedIds,
    selectedItems,
    hasSelection,
    isAllSelected,
    isIndeterminate,
    select,
    deselect,
    toggle,
    selectAll,
    clearSelection,
    isSelected,
  }
}

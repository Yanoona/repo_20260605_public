import { ref, computed, watch } from 'vue'
import type { Ref } from 'vue'

export function usePagination<T>(
  fetchFn: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>,
  defaultPageSize: number = 20
) {
  const data = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  const hasMore = computed(() => page.value < totalPages.value)

  async function fetch() {
    loading.value = true
    try {
      const result = await fetchFn(page.value, pageSize.value)
      data.value = result.data
      total.value = result.total
    } finally {
      loading.value = false
    }
  }

  function goToPage(newPage: number) {
    page.value = Math.max(1, Math.min(newPage, totalPages.value))
  }

  function nextPage() {
    if (hasMore.value) {
      page.value++
    }
  }

  function prevPage() {
    if (page.value > 1) {
      page.value--
    }
  }

  function changeSize(newSize: number) {
    pageSize.value = newSize
    page.value = 1
  }

  watch([page, pageSize], fetch)

  return {
    data,
    loading,
    page,
    pageSize,
    total,
    totalPages,
    hasMore,
    fetch,
    goToPage,
    nextPage,
    prevPage,
    changeSize,
  }
}

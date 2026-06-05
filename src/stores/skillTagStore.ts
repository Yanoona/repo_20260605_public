import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SkillTag, ListQuery } from '@/types'
import * as skillTagService from '@/services/skillTagService'

export const useSkillTagStore = defineStore('skillTag', () => {
  const skillTags = ref<SkillTag[]>([])
  const currentSkillTag = ref<SkillTag | null>(null)
  const loading = ref(false)
  const total = ref(0)

  const categories = computed(() => {
    const cats = new Set(skillTags.value.map((s) => s.category))
    return Array.from(cats)
  })

  const activeSkillTags = computed(() => skillTags.value.filter((s) => s.isActive))

  async function fetchSkillTags(query?: ListQuery) {
    loading.value = true
    try {
      const result = await skillTagService.getSkillTags(query)
      skillTags.value = result.data
      total.value = result.total
    } finally {
      loading.value = false
    }
  }

  async function fetchSkillTagById(id: string) {
    loading.value = true
    try {
      currentSkillTag.value = await skillTagService.getSkillTagById(id) || null
    } finally {
      loading.value = false
    }
  }

  async function createSkillTag(data: Partial<SkillTag>) {
    const skill = await skillTagService.createSkillTag(data)
    skillTags.value.unshift(skill)
    total.value++
    return skill
  }

  async function updateSkillTag(id: string, data: Partial<SkillTag>) {
    const skill = await skillTagService.updateSkillTag(id, data)
    const index = skillTags.value.findIndex((s) => s.id === id)
    if (index !== -1) {
      skillTags.value[index] = skill
    }
    if (currentSkillTag.value?.id === id) {
      currentSkillTag.value = skill
    }
    return skill
  }

  async function deleteSkillTag(id: string) {
    await skillTagService.deleteSkillTag(id)
    skillTags.value = skillTags.value.filter((s) => s.id !== id)
    total.value--
  }

  async function fetchSkillTagsByCategory(category: string) {
    loading.value = true
    try {
      const skills = await skillTagService.getSkillTagsByCategory(category)
      return skills
    } finally {
      loading.value = false
    }
  }

  return {
    skillTags,
    currentSkillTag,
    loading,
    total,
    categories,
    activeSkillTags,
    fetchSkillTags,
    fetchSkillTagById,
    createSkillTag,
    updateSkillTag,
    deleteSkillTag,
    fetchSkillTagsByCategory,
  }
})

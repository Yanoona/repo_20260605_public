import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useVolunteerStore } from '../src/stores/volunteerStore'

describe('Volunteer Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('initial state', () => {
    it('should have empty volunteers array', () => {
      const store = useVolunteerStore()
      expect(store.volunteers).toEqual([])
    })

    it('should have empty selectedIds', () => {
      const store = useVolunteerStore()
      expect(store.selectedIds).toEqual([])
    })

    it('should have correct initial pagination', () => {
      const store = useVolunteerStore()
      expect(store.page).toBe(1)
      expect(store.pageSize).toBe(20)
      expect(store.total).toBe(0)
    })
  })

  describe('selection', () => {
    it('should select volunteer', () => {
      const store = useVolunteerStore()
      store.selectVolunteer('vol-1')
      expect(store.selectedIds).toContain('vol-1')
    })

    it('should deselect volunteer', () => {
      const store = useVolunteerStore()
      store.selectVolunteer('vol-1')
      store.deselectVolunteer('vol-1')
      expect(store.selectedIds).not.toContain('vol-1')
    })

    it('should toggle selection', () => {
      const store = useVolunteerStore()
      store.toggleSelection('vol-1')
      expect(store.selectedIds).toContain('vol-1')
      store.toggleSelection('vol-1')
      expect(store.selectedIds).not.toContain('vol-1')
    })

    it('should select all', () => {
      const store = useVolunteerStore()
      store.volunteers = [
        { id: 'vol-1' } as any,
        { id: 'vol-2' } as any,
      ]
      store.selectAll()
      expect(store.selectedIds).toEqual(['vol-1', 'vol-2'])
    })

    it('should clear selection', () => {
      const store = useVolunteerStore()
      store.selectVolunteer('vol-1')
      store.selectVolunteer('vol-2')
      store.clearSelection()
      expect(store.selectedIds).toEqual([])
    })
  })

  describe('computed properties', () => {
    it('should compute selectedVolunteers', () => {
      const store = useVolunteerStore()
      store.volunteers = [
        { id: 'vol-1', name: 'A' } as any,
        { id: 'vol-2', name: 'B' } as any,
      ]
      store.selectVolunteer('vol-1')
      expect(store.selectedVolunteers).toHaveLength(1)
      expect(store.selectedVolunteers[0].id).toBe('vol-1')
    })

    it('should compute hasSelection', () => {
      const store = useVolunteerStore()
      expect(store.hasSelection).toBe(false)
      store.selectVolunteer('vol-1')
      expect(store.hasSelection).toBe(true)
    })
  })

  describe('filters', () => {
    it('should set filters', () => {
      const store = useVolunteerStore()
      const filters = [{ field: 'status', operator: 'eq', value: 'active' }]
      store.setFilters(filters)
      expect(store.filters).toEqual(filters)
    })

    it('should set keyword', () => {
      const store = useVolunteerStore()
      store.setKeyword('test')
      expect(store.keyword).toBe('test')
    })

    it('should clear filters', () => {
      const store = useVolunteerStore()
      store.setFilters([{ field: 'status', operator: 'eq', value: 'active' }])
      store.setKeyword('test')
      store.clearFilters()
      expect(store.filters).toEqual([])
      expect(store.keyword).toBe('')
    })
  })
})

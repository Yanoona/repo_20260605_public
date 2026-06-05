import { describe, it, expect } from 'vitest'
import { formatDate, formatDateTime, calculateDuration, getRelativeTime } from '../src/utils/dateUtils'

describe('Date Utils', () => {
  describe('formatDate', () => {
    it('should format date correctly with default format', () => {
      const date = '2024-01-15T10:30:00Z'
      const result = formatDate(date)
      expect(result).toMatch(/2024-01-15/)
    })

    it('should format date with custom format', () => {
      const date = '2024-01-15T10:30:00Z'
      const result = formatDate(date, 'YYYY/MM/DD')
      expect(result).toMatch(/2024\/01\/15/)
    })
  })

  describe('formatDateTime', () => {
    it('should format date and time correctly', () => {
      const date = '2024-01-15T10:30:00Z'
      const result = formatDateTime(date)
      expect(result).toContain('2024-01-15')
      expect(result).toContain(':')
    })
  })

  describe('calculateDuration', () => {
    it('should calculate duration in hours', () => {
      const start = '2024-01-15T08:00:00Z'
      const end = '2024-01-15T16:00:00Z'
      const duration = calculateDuration(start, end)
      expect(duration).toBe(8)
    })

    it('should handle partial hours', () => {
      const start = '2024-01-15T08:00:00Z'
      const end = '2024-01-15T10:30:00Z'
      const duration = calculateDuration(start, end)
      expect(duration).toBe(2.5)
    })
  })

  describe('getRelativeTime', () => {
    it('should return "刚刚" for recent time', () => {
      const date = new Date().toISOString()
      const result = getRelativeTime(date)
      expect(result).toBe('刚刚')
    })

    it('should return minutes ago', () => {
      const date = new Date(Date.now() - 5 * 60 * 1000).toISOString()
      const result = getRelativeTime(date)
      expect(result).toContain('分钟前')
    })
  })
})

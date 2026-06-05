import { describe, it, expect } from 'vitest'
import { generateId, generateCode, pick, omit, debounce, throttle } from '../src/utils/helpers'

describe('Helper Functions', () => {
  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId()
      const id2 = generateId()
      expect(id1).not.toBe(id2)
    })

    it('should generate valid UUID format', () => {
      const id = generateId()
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    })
  })

  describe('generateCode', () => {
    it('should generate code with prefix', () => {
      const code = generateCode('VOL')
      expect(code).toContain('VOL')
    })

    it('should generate unique codes', () => {
      const code1 = generateCode('POS')
      const code2 = generateCode('POS')
      expect(code1).not.toBe(code2)
    })
  })

  describe('pick', () => {
    it('should pick specified keys from object', () => {
      const obj = { a: 1, b: 2, c: 3 }
      const result = pick(obj, ['a', 'c'])
      expect(result).toEqual({ a: 1, c: 3 })
    })

    it('should ignore non-existent keys', () => {
      const obj = { a: 1, b: 2 }
      const result = pick(obj, ['a'])
      expect(result).toEqual({ a: 1 })
    })
  })

  describe('omit', () => {
    it('should omit specified keys from object', () => {
      const obj = { a: 1, b: 2, c: 3 }
      const result = omit(obj, ['b'])
      expect(result).toEqual({ a: 1, c: 3 })
    })

    it('should handle multiple keys', () => {
      const obj = { a: 1, b: 2, c: 3 }
      const result = omit(obj, ['a', 'c'])
      expect(result).toEqual({ b: 2 })
    })
  })

  describe('debounce', () => {
    it('should debounce function calls', async () => {
      let callCount = 0
      const fn = debounce(() => { callCount++ }, 50)

      fn()
      fn()
      fn()

      expect(callCount).toBe(0)

      await new Promise(resolve => setTimeout(resolve, 100))
      expect(callCount).toBe(1)
    })
  })

  describe('throttle', () => {
    it('should throttle function calls', async () => {
      let callCount = 0
      const fn = throttle(() => { callCount++ }, 50)

      fn()
      fn()
      fn()

      expect(callCount).toBe(1)

      await new Promise(resolve => setTimeout(resolve, 100))
      fn()
      expect(callCount).toBe(2)
    })
  })
})

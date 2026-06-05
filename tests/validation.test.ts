import { describe, it, expect } from 'vitest'
import { validateEntity, VolunteerSchema, getValidationErrors } from '../src/types/schemas'

describe('Validation Schemas', () => {
  describe('VolunteerSchema', () => {
    const validVolunteer = {
      id: 'test-id',
      code: 'VOL-001',
      name: '测试志愿者',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'admin',
      updatedBy: 'admin',
      version: 1,
      volunteerNo: 'VOL-001',
      realName: '测试志愿者',
      phone: '13812345678',
      gender: 'male',
      volunteerStatus: 'active',
      skillIds: [],
      activityCount: 0,
      totalServiceHours: 0,
      attendanceRate: 0.9,
      organization: '测试组织',
      joinDate: new Date().toISOString(),
      tags: [],
    }

    it('should validate a valid volunteer', () => {
      const result = validateEntity(VolunteerSchema, validVolunteer)
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
    })

    it('should reject invalid phone number', () => {
      const invalidVolunteer = { ...validVolunteer, phone: '12345' }
      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      expect(result.success).toBe(false)
      expect(result.errors).toBeDefined()
    })

    it('should reject invalid email', () => {
      const invalidVolunteer = { ...validVolunteer, email: 'invalid-email' }
      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      expect(result.success).toBe(false)
    })

    it('should reject missing required fields', () => {
      const { realName, ...invalidVolunteer } = validVolunteer
      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      expect(result.success).toBe(false)
    })

    it('should reject invalid status', () => {
      const invalidVolunteer = { ...validVolunteer, status: 'invalid_status' }
      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      expect(result.success).toBe(false)
    })

    it('should reject attendance rate out of range', () => {
      const invalidVolunteer = { ...validVolunteer, attendanceRate: 1.5 }
      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      expect(result.success).toBe(false)
    })
  })

  describe('getValidationErrors', () => {
    it('should format validation errors correctly', () => {
      const invalidVolunteer = {
        id: 'test-id',
        phone: '123',
        attendanceRate: 2,
      }

      const result = validateEntity(VolunteerSchema, invalidVolunteer)
      if (!result.success && result.errors) {
        const formatted = getValidationErrors(result.errors)
        expect(Object.keys(formatted).length).toBeGreaterThan(0)
      }
    })
  })
})

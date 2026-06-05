import { describe, it, expect, beforeEach } from 'vitest'
import { calculateSkillMatchScore, calculateAttendanceScore, calculateUrgencyScore } from '../src/services/matchingService'
import type { Volunteer, ActivityPosition, SkillTag } from '../src/types'

describe('Matching Service', () => {
  let mockVolunteer: Volunteer
  let mockPosition: ActivityPosition
  let mockSkills: SkillTag[]

  beforeEach(() => {
    mockSkills = [
      {
        id: 'skill-1',
        code: 'SKILL-001',
        name: '医疗急救',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'admin',
        updatedBy: 'admin',
        version: 1,
        skillCode: 'MED-001',
        skillName: '医疗急救',
        category: '医疗',
        level: 'advanced',
        requiredPositions: [],
        volunteerCount: 10,
        isActive: true,
        childrenSkillIds: [],
      },
      {
        id: 'skill-2',
        code: 'SKILL-002',
        name: '心理辅导',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'admin',
        updatedBy: 'admin',
        version: 1,
        skillCode: 'PSY-001',
        skillName: '心理辅导',
        category: '心理',
        level: 'expert',
        requiredPositions: [],
        volunteerCount: 5,
        isActive: true,
        childrenSkillIds: [],
      },
    ]

    mockVolunteer = {
      id: 'vol-1',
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
      skillIds: ['skill-1'],
      activityCount: 10,
      totalServiceHours: 50,
      attendanceRate: 0.9,
      organization: '测试组织',
      joinDate: new Date().toISOString(),
      tags: [],
    }

    mockPosition = {
      id: 'pos-1',
      code: 'POS-001',
      name: '测试岗位',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'admin',
      updatedBy: 'admin',
      version: 1,
      positionCode: 'POS-001',
      positionName: '测试岗位',
      activityId: 'act-1',
      activityName: '测试活动',
      requiredSkillIds: ['skill-1'],
      preferredSkillIds: ['skill-2'],
      requiredCount: 5,
      assignedCount: 3,
      pendingCount: 2,
      substituteCount: 1,
      priority: 'high',
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      location: '测试地点',
      responsiblePerson: '负责人',
      responsiblePersonId: 'user-1',
      allowSubstitute: true,
      status: 'recruiting',
      matchRate: 0.6,
      urgencyLevel: 3,
    }
  })

  describe('calculateSkillMatchScore', () => {
    it('should return high score when volunteer has all required skills', () => {
      const result = calculateSkillMatchScore(mockVolunteer, mockPosition, mockSkills)
      expect(result.score).toBeGreaterThan(0.5)
      expect(result.reasons.length).toBeGreaterThan(0)
    })

    it('should return low score when volunteer lacks required skills', () => {
      mockVolunteer.skillIds = ['skill-2']
      const result = calculateSkillMatchScore(mockVolunteer, mockPosition, mockSkills)
      expect(result.score).toBeLessThan(0.5)
      expect(result.risks.length).toBeGreaterThan(0)
    })

    it('should return perfect score when no required skills', () => {
      mockPosition.requiredSkillIds = []
      mockPosition.preferredSkillIds = []
      const result = calculateSkillMatchScore(mockVolunteer, mockPosition, mockSkills)
      expect(result.score).toBe(1)
    })
  })

  describe('calculateAttendanceScore', () => {
    it('should return score based on attendance rate', () => {
      const score = calculateAttendanceScore(mockVolunteer)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(1)
    })

    it('should increase score with more activities', () => {
      const lowActivityVolunteer = { ...mockVolunteer, activityCount: 1 }
      const highActivityVolunteer = { ...mockVolunteer, activityCount: 20 }

      const lowScore = calculateAttendanceScore(lowActivityVolunteer)
      const highScore = calculateAttendanceScore(highActivityVolunteer)

      expect(highScore).toBeGreaterThanOrEqual(lowScore)
    })
  })

  describe('calculateUrgencyScore', () => {
    it('should return higher score for critical priority', () => {
      mockPosition.priority = 'critical'
      const criticalScore = calculateUrgencyScore(mockPosition)

      mockPosition.priority = 'low'
      const lowScore = calculateUrgencyScore(mockPosition)

      expect(criticalScore).toBeGreaterThan(lowScore)
    })

    it('should consider shortage rate', () => {
      const fullPosition = { ...mockPosition, assignedCount: 5, requiredCount: 5 }
      const shortagePosition = { ...mockPosition, assignedCount: 1, requiredCount: 5 }

      const fullScore = calculateUrgencyScore(fullPosition)
      const shortageScore = calculateUrgencyScore(shortagePosition)

      expect(shortageScore).toBeGreaterThan(fullScore)
    })
  })
})

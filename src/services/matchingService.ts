import type { Volunteer, SkillTag, ActivityPosition, MatchingSuggestion } from '@/types'
import { getActiveSkillTags } from './skillTagService'
import { getUrgentPositions } from './positionService'
import { getActiveSubstitutes } from './substituteService'

export interface MatchingScore {
  skillMatchScore: number
  attendanceScore: number
  urgencyScore: number
  substituteScore: number
  totalScore: number
  matchReasons: string[]
  riskFactors: string[]
}

export function calculateSkillMatchScore(
  volunteer: Volunteer,
  position: ActivityPosition,
  allSkills: SkillTag[]
): { score: number; reasons: string[]; risks: string[] } {
  const reasons: string[] = []
  const risks: string[] = []

  const volunteerSkills = new Set(volunteer.skillIds)
  const requiredSkills = new Set(position.requiredSkillIds)
  const preferredSkills = new Set(position.preferredSkillIds)

  let requiredMatch = 0
  let preferredMatch = 0

  for (const skillId of requiredSkills) {
    if (volunteerSkills.has(skillId)) {
      requiredMatch++
      const skill = allSkills.find((s) => s.id === skillId)
      if (skill) {
        reasons.push(`具备必需技能: ${skill.skillName}`)
      }
    } else {
      const skill = allSkills.find((s) => s.id === skillId)
      if (skill) {
        risks.push(`缺少必需技能: ${skill.skillName}`)
      }
    }
  }

  for (const skillId of preferredSkills) {
    if (volunteerSkills.has(skillId)) {
      preferredMatch++
      const skill = allSkills.find((s) => s.id === skillId)
      if (skill) {
        reasons.push(`具备优先技能: ${skill.skillName}`)
      }
    }
  }

  const requiredScore = requiredSkills.size > 0 ? requiredMatch / requiredSkills.size : 1
  const preferredScore = preferredSkills.size > 0 ? preferredMatch / preferredSkills.size : 1

  const score = requiredScore * 0.7 + preferredScore * 0.3

  return { score, reasons, risks }
}

export function calculateAttendanceScore(volunteer: Volunteer): number {
  const baseScore = volunteer.attendanceRate
  const activityBonus = Math.min(volunteer.activityCount / 10, 0.1)
  return Math.min(baseScore + activityBonus, 1)
}

export function calculateUrgencyScore(position: ActivityPosition): number {
  const urgencyMap = { low: 0.25, medium: 0.5, high: 0.75, critical: 1 }
  const baseScore = urgencyMap[position.priority] || 0.5

  const shortageRate =
    position.requiredCount > 0
      ? (position.requiredCount - position.assignedCount) / position.requiredCount
      : 0

  return baseScore * 0.6 + shortageRate * 0.4
}

export async function calculateSubstituteScore(
  volunteer: Volunteer,
  position: ActivityPosition
): Promise<number> {
  const activeSubstitutes = await getActiveSubstitutes()
  const positionSubstitutes = activeSubstitutes.filter((s) => s.positionId === position.id)

  if (positionSubstitutes.length === 0) return 0.5

  const volunteerSubstitute = positionSubstitutes.find((s) => s.volunteerId === volunteer.id)
  if (volunteerSubstitute) {
    return 1 - (volunteerSubstitute.priority - 1) / positionSubstitutes.length
  }

  return 0.3
}

export async function calculateMatchingScore(
  volunteer: Volunteer,
  position: ActivityPosition
): Promise<MatchingScore> {
  const allSkills = await getActiveSkillTags()

  const { score: skillMatchScore, reasons: matchReasons, risks: riskFactors } = calculateSkillMatchScore(
    volunteer,
    position,
    allSkills
  )

  const attendanceScore = calculateAttendanceScore(volunteer)
  const urgencyScore = calculateUrgencyScore(position)
  const substituteScore = await calculateSubstituteScore(volunteer, position)

  const totalScore =
    skillMatchScore * 0.4 +
    attendanceScore * 0.25 +
    urgencyScore * 0.2 +
    substituteScore * 0.15

  return {
    skillMatchScore,
    attendanceScore,
    urgencyScore,
    substituteScore,
    totalScore,
    matchReasons,
    riskFactors,
  }
}

export async function generateMatchingSuggestions(
  volunteers: Volunteer[],
  positions: ActivityPosition[]
): Promise<MatchingSuggestion[]> {
  const suggestions: MatchingSuggestion[] = []

  for (const volunteer of volunteers) {
    for (const position of positions) {
      const score = await calculateMatchingScore(volunteer, position)

      if (score.totalScore >= 0.5) {
        suggestions.push({
          volunteerId: volunteer.id,
          volunteerName: volunteer.realName,
          volunteerNo: volunteer.volunteerNo,
          positionId: position.id,
          positionName: position.positionName,
          skillMatchScore: score.skillMatchScore,
          attendanceScore: score.attendanceScore,
          urgencyScore: score.urgencyScore,
          substituteScore: score.substituteScore,
          totalScore: score.totalScore,
          matchReasons: score.matchReasons,
          riskFactors: score.riskFactors,
          recommendedPriority: Math.round((1 - score.totalScore) * 10),
        })
      }
    }
  }

  return suggestions.sort((a, b) => b.totalScore - a.totalScore)
}

export async function getTopMatchingSuggestions(
  volunteer: Volunteer,
  limit: number = 5
): Promise<MatchingSuggestion[]> {
  const positions = await getUrgentPositions()
  const suggestions: MatchingSuggestion[] = []

  for (const position of positions) {
    const score = await calculateMatchingScore(volunteer, position)

    suggestions.push({
      volunteerId: volunteer.id,
      volunteerName: volunteer.realName,
      volunteerNo: volunteer.volunteerNo,
      positionId: position.id,
      positionName: position.positionName,
      skillMatchScore: score.skillMatchScore,
      attendanceScore: score.attendanceScore,
      urgencyScore: score.urgencyScore,
      substituteScore: score.substituteScore,
      totalScore: score.totalScore,
      matchReasons: score.matchReasons,
      riskFactors: score.riskFactors,
      recommendedPriority: Math.round((1 - score.totalScore) * 10),
    })
  }

  return suggestions.sort((a, b) => b.totalScore - a.totalScore).slice(0, limit)
}

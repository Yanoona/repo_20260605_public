import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { SkillTag, ListQuery, ListResult } from '@/types'

function generateSkillCode(): string {
  return `SKILL-${dayjs().format('YYYYMMDD')}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
}

function createDefaultSkillTag(partial: Partial<SkillTag>): SkillTag {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generateSkillCode(),
    name: partial.name || partial.skillName || '',
    status: partial.status || 'confirmed',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    skillCode: partial.skillCode || generateSkillCode(),
    skillName: partial.skillName || '',
    category: partial.category || 'general',
    description: partial.description,
    level: partial.level || 'intermediate',
    requiredPositions: partial.requiredPositions || [],
    volunteerCount: partial.volunteerCount || 0,
    isActive: partial.isActive ?? true,
    parentSkillId: partial.parentSkillId,
    childrenSkillIds: partial.childrenSkillIds || [],
  }
}

export async function getSkillTags(query?: ListQuery): Promise<ListResult<SkillTag>> {
  const db = await getDB()
  let data = await db.getAll('skillTags')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (s) =>
        s.skillName.toLowerCase().includes(keyword) ||
        s.skillCode.toLowerCase().includes(keyword) ||
        s.category.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((s) => {
        const value = s[filter.field as keyof SkillTag]
        switch (filter.operator) {
          case 'eq':
            return value === filter.value
          case 'ne':
            return value !== filter.value
          case 'contains':
            return String(value).includes(String(filter.value))
          default:
            return true
        }
      })
    }
  }

  const total = data.length
  const page = query?.pagination?.page || 1
  const pageSize = query?.pagination?.pageSize || 20
  const start = (page - 1) * pageSize

  return {
    data: data.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  }
}

export async function getSkillTagById(id: string): Promise<SkillTag | undefined> {
  const db = await getDB()
  return db.get('skillTags', id)
}

export async function createSkillTag(data: Partial<SkillTag>): Promise<SkillTag> {
  const db = await getDB()
  const skill = createDefaultSkillTag(data)
  await db.add('skillTags', skill)
  return skill
}

export async function updateSkillTag(id: string, data: Partial<SkillTag>): Promise<SkillTag> {
  const db = await getDB()
  const existing = await db.get('skillTags', id)
  if (!existing) {
    throw new Error(`SkillTag with id ${id} not found`)
  }

  const updated: SkillTag = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('skillTags', updated)
  return updated
}

export async function deleteSkillTag(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('skillTags', id)
}

export async function getSkillTagsByCategory(category: string): Promise<SkillTag[]> {
  const db = await getDB()
  return db.getAllFromIndex('skillTags', 'by-category', category)
}

export async function getActiveSkillTags(): Promise<SkillTag[]> {
  const db = await getDB()
  const all = await db.getAll('skillTags')
  return all.filter((s) => s.isActive)
}

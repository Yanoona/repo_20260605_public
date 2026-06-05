import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { ActivityPosition, ListQuery, ListResult } from '@/types'

function generatePositionCode(): string {
  return `POS-${dayjs().format('YYYYMMDD')}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
}

function createDefaultPosition(partial: Partial<ActivityPosition>): ActivityPosition {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generatePositionCode(),
    name: partial.name || partial.positionName || '',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    positionCode: partial.positionCode || generatePositionCode(),
    positionName: partial.positionName || '',
    activityId: partial.activityId || '',
    activityName: partial.activityName || '',
    description: partial.description,
    requiredSkillIds: partial.requiredSkillIds || [],
    preferredSkillIds: partial.preferredSkillIds || [],
    requiredCount: partial.requiredCount || 1,
    assignedCount: partial.assignedCount || 0,
    pendingCount: partial.pendingCount || 0,
    substituteCount: partial.substituteCount || 0,
    priority: partial.priority || 'medium',
    startTime: partial.startTime || now,
    endTime: partial.endTime || now,
    location: partial.location || '',
    responsiblePerson: partial.responsiblePerson || '',
    responsiblePersonId: partial.responsiblePersonId || '',
    minServiceHours: partial.minServiceHours,
    maxServiceHours: partial.maxServiceHours,
    allowSubstitute: partial.allowSubstitute ?? true,
    status: partial.status || 'planning',
    matchRate: partial.matchRate || 0,
    urgencyLevel: partial.urgencyLevel || 0,
  }
}

export async function getPositions(query?: ListQuery): Promise<ListResult<ActivityPosition>> {
  const db = await getDB()
  let data = await db.getAll('activityPositions')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (p) =>
        p.positionName.toLowerCase().includes(keyword) ||
        p.positionCode.toLowerCase().includes(keyword) ||
        p.activityName.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((p) => {
        const value = p[filter.field as keyof ActivityPosition]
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

export async function getPositionById(id: string): Promise<ActivityPosition | undefined> {
  const db = await getDB()
  return db.get('activityPositions', id)
}

export async function createPosition(data: Partial<ActivityPosition>): Promise<ActivityPosition> {
  const db = await getDB()
  const position = createDefaultPosition(data)
  await db.add('activityPositions', position)
  return position
}

export async function updatePosition(
  id: string,
  data: Partial<ActivityPosition>
): Promise<ActivityPosition> {
  const db = await getDB()
  const existing = await db.get('activityPositions', id)
  if (!existing) {
    throw new Error(`Position with id ${id} not found`)
  }

  const updated: ActivityPosition = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('activityPositions', updated)
  return updated
}

export async function deletePosition(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('activityPositions', id)
}

export async function getPositionsByActivity(activityId: string): Promise<ActivityPosition[]> {
  const db = await getDB()
  return db.getAllFromIndex('activityPositions', 'by-activity', activityId)
}

export async function getUrgentPositions(): Promise<ActivityPosition[]> {
  const db = await getDB()
  const all = await db.getAll('activityPositions')
  return all.filter((p) => p.urgencyLevel >= 3 || p.priority === 'critical')
}

import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { SubstituteQueue, ListQuery, ListResult } from '@/types'

function generateQueueNo(): string {
  return `SUB-${dayjs().format('YYYYMMDDHHmmss')}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
}

function createDefaultSubstitute(partial: Partial<SubstituteQueue>): SubstituteQueue {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generateQueueNo(),
    name: partial.name || partial.queueNo || '',
    status: partial.status || 'pending_review',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    queueNo: partial.queueNo || generateQueueNo(),
    volunteerId: partial.volunteerId || '',
    volunteerName: partial.volunteerName || '',
    volunteerNo: partial.volunteerNo || '',
    positionId: partial.positionId || '',
    positionName: partial.positionName || '',
    activityId: partial.activityId || '',
    activityName: partial.activityName || '',
    priority: partial.priority || 1,
    reason: partial.reason || '',
    expectedStartTime: partial.expectedStartTime || now,
    expectedEndTime: partial.expectedEndTime || now,
    isNotified: partial.isNotified || false,
    notifyTime: partial.notifyTime,
    isActive: partial.isActive ?? true,
    matchedPositionId: partial.matchedPositionId,
    matchedTime: partial.matchedTime,
    expireTime: partial.expireTime || dayjs().add(7, 'day').toISOString(),
  }
}

export async function getSubstitutes(query?: ListQuery): Promise<ListResult<SubstituteQueue>> {
  const db = await getDB()
  let data = await db.getAll('substituteQueues')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (s) =>
        s.volunteerName.toLowerCase().includes(keyword) ||
        s.queueNo.toLowerCase().includes(keyword) ||
        s.positionName.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((s) => {
        const value = s[filter.field as keyof SubstituteQueue]
        switch (filter.operator) {
          case 'eq':
            return value === filter.value
          case 'ne':
            return value !== filter.value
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

export async function getSubstituteById(id: string): Promise<SubstituteQueue | undefined> {
  const db = await getDB()
  return db.get('substituteQueues', id)
}

export async function createSubstitute(data: Partial<SubstituteQueue>): Promise<SubstituteQueue> {
  const db = await getDB()
  const substitute = createDefaultSubstitute(data)
  await db.add('substituteQueues', substitute)
  return substitute
}

export async function updateSubstitute(
  id: string,
  data: Partial<SubstituteQueue>
): Promise<SubstituteQueue> {
  const db = await getDB()
  const existing = await db.get('substituteQueues', id)
  if (!existing) {
    throw new Error(`SubstituteQueue with id ${id} not found`)
  }

  const updated: SubstituteQueue = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('substituteQueues', updated)
  return updated
}

export async function deleteSubstitute(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('substituteQueues', id)
}

export async function getActiveSubstitutes(): Promise<SubstituteQueue[]> {
  const db = await getDB()
  const all = await db.getAll('substituteQueues')
  return all.filter((s) => s.isActive && !s.matchedPositionId)
}

export async function matchSubstitute(
  id: string,
  positionId: string
): Promise<SubstituteQueue> {
  return updateSubstitute(id, {
    matchedPositionId: positionId,
    matchedTime: dayjs().toISOString(),
    isActive: false,
    status: 'confirmed',
  })
}

import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { ExceptionEvent, ListQuery, ListResult } from '@/types'

function generateExceptionNo(): string {
  return `EX-${dayjs().format('YYYYMMDDHHmmss')}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
}

function createDefaultException(partial: Partial<ExceptionEvent>): ExceptionEvent {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generateExceptionNo(),
    name: partial.name || partial.eventNo || '',
    status: partial.status || 'pending_review',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    eventNo: partial.eventNo || generateExceptionNo(),
    eventType: partial.eventType || 'skill_mismatch',
    severity: partial.severity || 'medium',
    entityType: partial.entityType || '',
    entityId: partial.entityId || '',
    entityCode: partial.entityCode || '',
    triggerField: partial.triggerField || '',
    triggerValue: partial.triggerValue || '',
    threshold: partial.threshold || '',
    description: partial.description || '',
    impact: partial.impact || '',
    suggestedActions: partial.suggestedActions || [],
    assignedTo: partial.assignedTo,
    assignedTime: partial.assignedTime,
    deadline: partial.deadline,
    resolvedTime: partial.resolvedTime,
    resolvedBy: partial.resolvedBy,
    resolution: partial.resolution,
    relatedExceptionIds: partial.relatedExceptionIds || [],
  }
}

export async function getExceptions(query?: ListQuery): Promise<ListResult<ExceptionEvent>> {
  const db = await getDB()
  let data = await db.getAll('exceptionEvents')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (e) =>
        e.eventNo.toLowerCase().includes(keyword) ||
        e.description.toLowerCase().includes(keyword) ||
        e.entityCode.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((e) => {
        const value = e[filter.field as keyof ExceptionEvent]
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

export async function getExceptionById(id: string): Promise<ExceptionEvent | undefined> {
  const db = await getDB()
  return db.get('exceptionEvents', id)
}

export async function createException(data: Partial<ExceptionEvent>): Promise<ExceptionEvent> {
  const db = await getDB()
  const exception = createDefaultException(data)
  await db.add('exceptionEvents', exception)
  return exception
}

export async function updateException(
  id: string,
  data: Partial<ExceptionEvent>
): Promise<ExceptionEvent> {
  const db = await getDB()
  const existing = await db.get('exceptionEvents', id)
  if (!existing) {
    throw new Error(`ExceptionEvent with id ${id} not found`)
  }

  const updated: ExceptionEvent = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('exceptionEvents', updated)
  return updated
}

export async function resolveException(
  id: string,
  resolvedBy: string,
  resolution: string
): Promise<ExceptionEvent> {
  return updateException(id, {
    status: 'confirmed',
    resolvedBy,
    resolvedTime: dayjs().toISOString(),
    resolution,
  })
}

export async function getUnresolvedExceptions(): Promise<ExceptionEvent[]> {
  const db = await getDB()
  const all = await db.getAll('exceptionEvents')
  return all.filter((e) => e.status === 'pending_review' || e.status === 'pending_supplement')
}

export async function getExceptionsByType(eventType: string): Promise<ExceptionEvent[]> {
  const db = await getDB()
  return db.getAllFromIndex('exceptionEvents', 'by-type', eventType)
}

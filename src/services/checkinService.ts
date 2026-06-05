import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { CheckinRecord, ListQuery, ListResult } from '@/types'

function generateCheckinNo(): string {
  return `CK-${dayjs().format('YYYYMMDDHHmmss')}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`
}

function createDefaultCheckin(partial: Partial<CheckinRecord>): CheckinRecord {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generateCheckinNo(),
    name: partial.name || partial.recordNo || '',
    status: partial.status || 'draft',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    recordNo: partial.recordNo || generateCheckinNo(),
    volunteerId: partial.volunteerId || '',
    volunteerName: partial.volunteerName || '',
    volunteerNo: partial.volunteerNo || '',
    positionId: partial.positionId || '',
    positionName: partial.positionName || '',
    activityId: partial.activityId || '',
    activityName: partial.activityName || '',
    checkinTime: partial.checkinTime,
    checkoutTime: partial.checkoutTime,
    actualServiceHours: partial.actualServiceHours || 0,
    expectedServiceHours: partial.expectedServiceHours || 0,
    checkinStatus: partial.checkinStatus || 'absent',
    checkinLocation: partial.checkinLocation,
    checkoutLocation: partial.checkoutLocation,
    checkinPhoto: partial.checkinPhoto,
    checkoutPhoto: partial.checkoutPhoto,
    proofId: partial.proofId,
    isLate: partial.isLate || false,
    isEarlyLeave: partial.isEarlyLeave || false,
    lateMinutes: partial.lateMinutes || 0,
    earlyLeaveMinutes: partial.earlyLeaveMinutes || 0,
    reviewer: partial.reviewer,
    reviewTime: partial.reviewTime,
    reviewRemark: partial.reviewRemark,
  }
}

export async function getCheckinRecords(query?: ListQuery): Promise<ListResult<CheckinRecord>> {
  const db = await getDB()
  let data = await db.getAll('checkinRecords')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (c) =>
        c.volunteerName.toLowerCase().includes(keyword) ||
        c.recordNo.toLowerCase().includes(keyword) ||
        c.positionName.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((c) => {
        const value = c[filter.field as keyof CheckinRecord]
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

export async function getCheckinById(id: string): Promise<CheckinRecord | undefined> {
  const db = await getDB()
  return db.get('checkinRecords', id)
}

export async function createCheckin(data: Partial<CheckinRecord>): Promise<CheckinRecord> {
  const db = await getDB()
  const checkin = createDefaultCheckin(data)
  await db.add('checkinRecords', checkin)
  return checkin
}

export async function updateCheckin(
  id: string,
  data: Partial<CheckinRecord>
): Promise<CheckinRecord> {
  const db = await getDB()
  const existing = await db.get('checkinRecords', id)
  if (!existing) {
    throw new Error(`CheckinRecord with id ${id} not found`)
  }

  const updated: CheckinRecord = {
    ...existing,
    ...data,
    id: existing.id,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('checkinRecords', updated)
  return updated
}

export async function deleteCheckin(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('checkinRecords', id)
}

export async function getCheckinsByVolunteer(volunteerId: string): Promise<CheckinRecord[]> {
  const db = await getDB()
  return db.getAllFromIndex('checkinRecords', 'by-volunteer', volunteerId)
}

export async function getCheckinsByPosition(positionId: string): Promise<CheckinRecord[]> {
  const db = await getDB()
  return db.getAllFromIndex('checkinRecords', 'by-position', positionId)
}

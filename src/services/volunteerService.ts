import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { getDB } from './database'
import type { Volunteer, ListQuery, ListResult, EntityStatus } from '@/types'

function generateVolunteerCode(): string {
  return `VOL-${dayjs().format('YYYYMMDD')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

function createDefaultVolunteer(partial: Partial<Volunteer>): Volunteer {
  const now = dayjs().toISOString()
  return {
    id: uuidv4(),
    code: partial.code || generateVolunteerCode(),
    name: partial.name || partial.realName || '',
    status: partial.status || 'draft',
    createdAt: partial.createdAt || now,
    updatedAt: now,
    createdBy: partial.createdBy || 'system',
    updatedBy: 'system',
    remark: partial.remark,
    batchId: partial.batchId,
    version: partial.version || 1,
    volunteerNo: partial.volunteerNo || generateVolunteerCode(),
    realName: partial.realName || '',
    phone: partial.phone || '',
    email: partial.email,
    idCard: partial.idCard,
    gender: partial.gender || 'male',
    birthDate: partial.birthDate,
    avatar: partial.avatar,
    volunteerStatus: partial.volunteerStatus || 'pending',
    skillIds: partial.skillIds || [],
    activityCount: partial.activityCount || 0,
    totalServiceHours: partial.totalServiceHours || 0,
    attendanceRate: partial.attendanceRate || 0,
    organization: partial.organization || '',
    emergencyContact: partial.emergencyContact,
    emergencyPhone: partial.emergencyPhone,
    address: partial.address,
    joinDate: partial.joinDate || now,
    lastActivityDate: partial.lastActivityDate,
    tags: partial.tags || [],
  }
}

export async function getVolunteers(query?: ListQuery): Promise<ListResult<Volunteer>> {
  const db = await getDB()
  let data = await db.getAll('volunteers')

  if (query?.keyword) {
    const keyword = query.keyword.toLowerCase()
    data = data.filter(
      (v) =>
        v.realName.toLowerCase().includes(keyword) ||
        v.volunteerNo.toLowerCase().includes(keyword) ||
        v.organization.toLowerCase().includes(keyword)
    )
  }

  if (query?.filters) {
    for (const filter of query.filters) {
      data = data.filter((v) => {
        const value = v[filter.field as keyof Volunteer]
        switch (filter.operator) {
          case 'eq':
            return value === filter.value
          case 'ne':
            return value !== filter.value
          case 'contains':
            return String(value).includes(String(filter.value))
          case 'in':
            return Array.isArray(filter.value) && filter.value.includes(value)
          default:
            return true
        }
      })
    }
  }

  if (query?.sorts) {
    for (const sort of query.sorts) {
      data.sort((a, b) => {
        const aVal = a[sort.field as keyof Volunteer]
        const bVal = b[sort.field as keyof Volunteer]
        if (aVal === undefined || bVal === undefined) return 0
        const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        return sort.order === 'desc' ? -cmp : cmp
      })
    }
  }

  const total = data.length
  const page = query?.pagination?.page || 1
  const pageSize = query?.pagination?.pageSize || 20
  const start = (page - 1) * pageSize
  const end = start + pageSize

  return {
    data: data.slice(start, end),
    total,
    page,
    pageSize,
  }
}

export async function getVolunteerById(id: string): Promise<Volunteer | undefined> {
  const db = await getDB()
  return db.get('volunteers', id)
}

export async function getVolunteerByCode(code: string): Promise<Volunteer | undefined> {
  const db = await getDB()
  return db.getFromIndex('volunteers', 'by-code', code)
}

export async function createVolunteer(data: Partial<Volunteer>): Promise<Volunteer> {
  const db = await getDB()
  const volunteer = createDefaultVolunteer(data)
  await db.add('volunteers', volunteer)
  return volunteer
}

export async function updateVolunteer(id: string, data: Partial<Volunteer>): Promise<Volunteer> {
  const db = await getDB()
  const existing = await db.get('volunteers', id)
  if (!existing) {
    throw new Error(`Volunteer with id ${id} not found`)
  }

  const updated: Volunteer = {
    ...existing,
    ...data,
    id: existing.id,
    code: existing.code,
    volunteerNo: existing.volunteerNo,
    updatedAt: dayjs().toISOString(),
    version: existing.version + 1,
  }

  await db.put('volunteers', updated)
  return updated
}

export async function deleteVolunteer(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('volunteers', id)
}

export async function batchUpdateVolunteerStatus(
  ids: string[],
  status: EntityStatus
): Promise<Volunteer[]> {
  const db = await getDB()
  const results: Volunteer[] = []

  for (const id of ids) {
    const existing = await db.get('volunteers', id)
    if (existing) {
      const updated: Volunteer = {
        ...existing,
        status,
        updatedAt: dayjs().toISOString(),
        version: existing.version + 1,
      }
      await db.put('volunteers', updated)
      results.push(updated)
    }
  }

  return results
}

export async function getVolunteerCount(): Promise<number> {
  const db = await getDB()
  return db.count('volunteers')
}

export async function getVolunteersByOrganization(organization: string): Promise<Volunteer[]> {
  const db = await getDB()
  return db.getAllFromIndex('volunteers', 'by-organization', organization)
}

export async function getVolunteersByStatus(status: EntityStatus): Promise<Volunteer[]> {
  const db = await getDB()
  return db.getAllFromIndex('volunteers', 'by-status', status)
}

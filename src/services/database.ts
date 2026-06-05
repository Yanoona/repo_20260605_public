import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type {
  Volunteer,
  SkillTag,
  ActivityPosition,
  CheckinRecord,
  ServiceProof,
  SubstituteQueue,
  ActivityFeedback,
  StatusTransition,
  RuleConfig,
  ExceptionEvent,
} from '@/types'

interface VolunteerWorkbenchDB extends DBSchema {
  volunteers: {
    key: string
    value: Volunteer
    indexes: {
      'by-code': string
      'by-status': string
      'by-organization': string
    }
  }
  skillTags: {
    key: string
    value: SkillTag
    indexes: {
      'by-code': string
      'by-category': string
    }
  }
  activityPositions: {
    key: string
    value: ActivityPosition
    indexes: {
      'by-code': string
      'by-activity': string
      'by-status': string
    }
  }
  checkinRecords: {
    key: string
    value: CheckinRecord
    indexes: {
      'by-volunteer': string
      'by-position': string
      'by-activity': string
    }
  }
  serviceProofs: {
    key: string
    value: ServiceProof
    indexes: {
      'by-volunteer': string
      'by-activity': string
    }
  }
  substituteQueues: {
    key: string
    value: SubstituteQueue
    indexes: {
      'by-volunteer': string
      'by-position': string
    }
  }
  activityFeedbacks: {
    key: string
    value: ActivityFeedback
    indexes: {
      'by-activity': string
      'by-volunteer': string
    }
  }
  statusTransitions: {
    key: string
    value: StatusTransition
    indexes: {
      'by-entity': string
    }
  }
  ruleConfigs: {
    key: string
    value: RuleConfig
    indexes: {
      'by-type': string
    }
  }
  exceptionEvents: {
    key: string
    value: ExceptionEvent
    indexes: {
      'by-type': string
      'by-severity': string
    }
  }
}

let dbInstance: IDBPDatabase<VolunteerWorkbenchDB> | null = null

export async function getDB(): Promise<IDBPDatabase<VolunteerWorkbenchDB>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<VolunteerWorkbenchDB>('volunteer-workbench-db', 1, {
    upgrade(db) {
      const volunteerStore = db.createObjectStore('volunteers', { keyPath: 'id' })
      volunteerStore.createIndex('by-code', 'code')
      volunteerStore.createIndex('by-status', 'status')
      volunteerStore.createIndex('by-organization', 'organization')

      const skillStore = db.createObjectStore('skillTags', { keyPath: 'id' })
      skillStore.createIndex('by-code', 'skillCode')
      skillStore.createIndex('by-category', 'category')

      const positionStore = db.createObjectStore('activityPositions', { keyPath: 'id' })
      positionStore.createIndex('by-code', 'positionCode')
      positionStore.createIndex('by-activity', 'activityId')
      positionStore.createIndex('by-status', 'status')

      const checkinStore = db.createObjectStore('checkinRecords', { keyPath: 'id' })
      checkinStore.createIndex('by-volunteer', 'volunteerId')
      checkinStore.createIndex('by-position', 'positionId')
      checkinStore.createIndex('by-activity', 'activityId')

      const proofStore = db.createObjectStore('serviceProofs', { keyPath: 'id' })
      proofStore.createIndex('by-volunteer', 'volunteerId')
      proofStore.createIndex('by-activity', 'activityId')

      const substituteStore = db.createObjectStore('substituteQueues', { keyPath: 'id' })
      substituteStore.createIndex('by-volunteer', 'volunteerId')
      substituteStore.createIndex('by-position', 'positionId')

      const feedbackStore = db.createObjectStore('activityFeedbacks', { keyPath: 'id' })
      feedbackStore.createIndex('by-activity', 'activityId')
      feedbackStore.createIndex('by-volunteer', 'volunteerId')

      const transitionStore = db.createObjectStore('statusTransitions', { keyPath: 'id' })
      transitionStore.createIndex('by-entity', 'entityId')

      const ruleStore = db.createObjectStore('ruleConfigs', { keyPath: 'id' })
      ruleStore.createIndex('by-type', 'ruleType')

      const exceptionStore = db.createObjectStore('exceptionEvents', { keyPath: 'id' })
      exceptionStore.createIndex('by-type', 'eventType')
      exceptionStore.createIndex('by-severity', 'severity')
    },
  })

  return dbInstance
}

export async function clearAllData(): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(
    [
      'volunteers',
      'skillTags',
      'activityPositions',
      'checkinRecords',
      'serviceProofs',
      'substituteQueues',
      'activityFeedbacks',
      'statusTransitions',
      'ruleConfigs',
      'exceptionEvents',
    ],
    'readwrite'
  )

  await Promise.all([
    tx.objectStore('volunteers').clear(),
    tx.objectStore('skillTags').clear(),
    tx.objectStore('activityPositions').clear(),
    tx.objectStore('checkinRecords').clear(),
    tx.objectStore('serviceProofs').clear(),
    tx.objectStore('substituteQueues').clear(),
    tx.objectStore('activityFeedbacks').clear(),
    tx.objectStore('statusTransitions').clear(),
    tx.objectStore('ruleConfigs').clear(),
    tx.objectStore('exceptionEvents').clear(),
  ])

  await tx.done
}

export async function exportAllData(): Promise<Record<string, unknown[]>> {
  const db = await getDB()
  return {
    volunteers: await db.getAll('volunteers'),
    skillTags: await db.getAll('skillTags'),
    activityPositions: await db.getAll('activityPositions'),
    checkinRecords: await db.getAll('checkinRecords'),
    serviceProofs: await db.getAll('serviceProofs'),
    substituteQueues: await db.getAll('substituteQueues'),
    activityFeedbacks: await db.getAll('activityFeedbacks'),
    statusTransitions: await db.getAll('statusTransitions'),
    ruleConfigs: await db.getAll('ruleConfigs'),
    exceptionEvents: await db.getAll('exceptionEvents'),
  }
}

export async function importAllData(data: Record<string, unknown[]>): Promise<void> {
  const db = await getDB()
  await clearAllData()

  const tx = db.transaction(
    [
      'volunteers',
      'skillTags',
      'activityPositions',
      'checkinRecords',
      'serviceProofs',
      'substituteQueues',
      'activityFeedbacks',
      'statusTransitions',
      'ruleConfigs',
      'exceptionEvents',
    ],
    'readwrite'
  )

  const stores = {
    volunteers: tx.objectStore('volunteers'),
    skillTags: tx.objectStore('skillTags'),
    activityPositions: tx.objectStore('activityPositions'),
    checkinRecords: tx.objectStore('checkinRecords'),
    serviceProofs: tx.objectStore('serviceProofs'),
    substituteQueues: tx.objectStore('substituteQueues'),
    activityFeedbacks: tx.objectStore('activityFeedbacks'),
    statusTransitions: tx.objectStore('statusTransitions'),
    ruleConfigs: tx.objectStore('ruleConfigs'),
    exceptionEvents: tx.objectStore('exceptionEvents'),
  }

  for (const [key, store] of Object.entries(stores)) {
    const items = data[key] || []
    for (const item of items) {
      await store.add(item as never)
    }
  }

  await tx.done
}

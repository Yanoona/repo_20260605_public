import { getDB } from '../services/database'
import { allSeedData } from '../data/seed'

async function checkDatabaseEmpty(): Promise<boolean> {
  const db = await getDB()
  const volunteers = await db.getAll('volunteers')
  return volunteers.length === 0
}

export async function initializeSeedData(): Promise<void> {
  const isEmpty = await checkDatabaseEmpty()

  if (!isEmpty) {
    console.log('Database already has data, skipping seed initialization')
    return
  }

  console.log('Initializing seed data...')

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

  for (const volunteer of allSeedData.volunteers) {
    await tx.objectStore('volunteers').add(volunteer)
  }

  for (const skill of allSeedData.skillTags) {
    await tx.objectStore('skillTags').add(skill)
  }

  for (const position of allSeedData.positions) {
    await tx.objectStore('activityPositions').add(position)
  }

  for (const checkin of allSeedData.checkinRecords) {
    await tx.objectStore('checkinRecords').add(checkin)
  }

  for (const exception of allSeedData.exceptions) {
    await tx.objectStore('exceptionEvents').add(exception)
  }

  for (const substitute of allSeedData.substitutes) {
    await tx.objectStore('substituteQueues').add(substitute)
  }

  await tx.done

  console.log('Seed data initialized successfully!')
  console.log(`- Volunteers: ${allSeedData.volunteers.length}`)
  console.log(`- Skill Tags: ${allSeedData.skillTags.length}`)
  console.log(`- Positions: ${allSeedData.positions.length}`)
  console.log(`- Checkin Records: ${allSeedData.checkinRecords.length}`)
  console.log(`- Exceptions: ${allSeedData.exceptions.length}`)
  console.log(`- Substitutes: ${allSeedData.substitutes.length}`)
}

export async function resetToSeedData(): Promise<void> {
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

  await initializeSeedData()
}

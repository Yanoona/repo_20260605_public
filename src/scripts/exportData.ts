import { exportAllData } from '../services/database'
import { saveAs } from 'file-saver'

async function exportData() {
  console.log('Exporting all data...')
  const data = await exportAllData()

  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })

  const filename = `volunteer-data-export-${new Date().toISOString().split('T')[0]}.json`
  saveAs(blob, filename)

  console.log(`Data exported to ${filename}`)
  console.log(`Total records:`)
  console.log(`- Volunteers: ${(data.volunteers as unknown[]).length}`)
  console.log(`- Skill Tags: ${(data.skillTags as unknown[]).length}`)
  console.log(`- Positions: ${(data.activityPositions as unknown[]).length}`)
  console.log(`- Checkin Records: ${(data.checkinRecords as unknown[]).length}`)
  console.log(`- Exceptions: ${(data.exceptionEvents as unknown[]).length}`)
  console.log(`- Substitutes: ${(data.substituteQueues as unknown[]).length}`)
}

exportData().catch(console.error)

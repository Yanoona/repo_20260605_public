import { clearAllData } from '../services/database'

async function resetData() {
  console.log('Clearing all data...')
  await clearAllData()
  console.log('All data has been cleared!')
  console.log('Please run "npm run seed:init" to reinitialize seed data')
}

resetData().catch(console.error)

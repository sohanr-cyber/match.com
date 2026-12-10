import db from '@/database/connection'
import User from '@/database/model/User'

// Only public card values: no names, contacts, credentials or member histories.
const previewFields = '-_id profileId gender bornAt height skinColor city profession professionCategory isVerified isDemo'

export async function readProfilePreviews (query = {}) {
  await db.connect()
  const filters = { active: true }
  for (const key of ['gender', 'city', 'district', 'upazilla']) {
    if (typeof query[key] === 'string' && query[key] !== 'All' && query[key].length <= 100) filters[key] = query[key]
  }
  for (const [key, field] of [['maritalStatuses', 'maritalStatus'], ['skinColors', 'skinColor'], ['educationTypes', 'educationType'], ['educationalStatuses', 'education'], ['professions', 'profession'], ['professionCategories', 'professionCategory']]) {
    if (typeof query[key] === 'string' && query[key] !== 'All' && query[key].length <= 200) filters[field] = { $in: query[key].split(',').slice(0, 20) }
  }
  const profiles = await User.find(filters).select(previewFields).sort({ createdAt: -1 }).limit(8).lean()
  return JSON.parse(JSON.stringify(profiles))
}

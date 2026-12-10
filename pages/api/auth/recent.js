import nextConnect from 'next-connect'
import User from '@/database/model/User'
import db from '@/database/connection'
import { profileCardFields } from '@/utility/profile-card-fields'

const handler = nextConnect()

handler.get(async (req, res) => {
  try {
    await db.connect()
    const users = await User.find({ active: true }).select(profileCardFields)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
    res.status(200).json(users)
    await db.disconnect()
  } catch (error) {
    return res.status(500).json({ error: 'Could not load recent profiles.' })
  }
})

export default handler

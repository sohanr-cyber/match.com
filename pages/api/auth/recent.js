import nextConnect from 'next-connect'
import User from '@/database/model/User'
import db from '@/database/connection'
import { profileCardFields } from '@/utility/profile-card-fields'
import { listingRequiresLogin, viewerFromRequest } from '@/utility/profile-access'

const handler = nextConnect()

handler.get(async (req, res) => {
  try {
    if (listingRequiresLogin() && !viewerFromRequest(req)) return res.status(401).json({ error: 'Sign in to browse profiles.' })
    await db.connect()
    const users = await User.find({ active: true }).select(profileCardFields)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    res.setHeader('Cache-Control', listingRequiresLogin() ? 'private, no-store' : 'public, s-maxage=30, stale-while-revalidate=60')
    res.status(200).json(users)
    await db.disconnect()
  } catch (error) {
    return res.status(500).json({ error: 'Could not load recent profiles.' })
  }
})

export default handler

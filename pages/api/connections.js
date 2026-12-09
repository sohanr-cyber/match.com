import nextConnect from 'next-connect'
import { isAuth } from '@/utils'
import db from '@/database/connection'
import User from '@/database/model/User'
import { connectionBalance } from '@/utility/connections'

const handler = nextConnect()
handler.use(isAuth)
handler.get(async (req, res) => {
  try {
    await db.connect()
    const user = await User.findById(req.user._id).select('profileId +connectionCredits').lean()
    if (!user) return res.status(404).json({ error: 'Account not found.' })
    res.setHeader('Cache-Control', 'private, no-store')
    return res.json({ profileId: user.profileId, balance: connectionBalance(user.connectionCredits) })
  } catch { return res.status(500).json({ error: 'Could not load connections.' }) }
})
export default handler

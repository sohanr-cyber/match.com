import nextConnect from 'next-connect'
import { isAuth } from '@/utils'
import db from '@/database/connection'
import User from '@/database/model/User'
import ConnectionPurchase from '@/database/model/ConnectionPurchase'
import { FREE_CONNECTIONS, CONNECTION_PRICE_BDT } from '@/utility/connections'

const handler = nextConnect()
handler.use(isAuth)
handler.post(async (req, res) => {
  try {
    await db.connect()
    const actor = await User.findById(req.user._id).select('role').lean()
    if (actor?.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' })
    const { quantity, profileId, reference, paymentVerified } = req.body || {}
    if (paymentVerified !== true || !Number.isInteger(quantity) || quantity < 1 || quantity > 100 || typeof profileId !== 'string' || typeof reference !== 'string' || reference.trim().length < 4 || reference.trim().length > 100) return res.status(400).json({ error: 'Enter a valid profile ID, quantity, payment reference and confirm payment verification.' })
    // Ensure the unique payment reference index exists before accepting grants.
    await ConnectionPurchase.init()
    const result = await User.db.transaction(async session => {
      const existing = await ConnectionPurchase.exists({ reference: reference.trim().toUpperCase() }).session(session)
      if (existing) return { error: 'This payment reference has already been credited.' }
      const user = await User.findOneAndUpdate(
        { profileId: profileId.trim() },
        [{ $set: { connectionCredits: { $add: [{ $ifNull: ['$connectionCredits', FREE_CONNECTIONS] }, quantity] } } }],
        { new: true, session }
      ).select('profileId +connectionCredits')
      if (!user) return { error: 'Profile not found.' }
      await ConnectionPurchase.create([{ user: user._id, grantedBy: req.user._id, quantity, amount: quantity * CONNECTION_PRICE_BDT, reference: reference.trim().toUpperCase() }], { session })
      return { profileId: user.profileId, balance: user.connectionCredits }
    })
    return res.status(result.error ? 400 : 200).json(result)
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({ error: error.code === 11000 ? 'This payment reference has already been credited.' : 'Could not add connections.' })
  }
})
export default handler

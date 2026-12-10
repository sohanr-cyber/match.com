import FamilyService from '@/services/family-service'
import { isAuth } from '@/utils'
import resolveProfileUpdateTarget from '@/utility/resolve-profile-update-target'
import nextConnect from 'next-connect'

const handler = nextConnect()
handler.use(isAuth)

handler.get(async (req, res) => {
  try {
    const service = new FamilyService()
    const userId = req.query.id
    const { data: user } = await service.FindFamilyByUserId(userId)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not load family details.' })
  }
})


handler.put(async (req, res) => {
  try {
    const service = new FamilyService()
    const id = await resolveProfileUpdateTarget(req, res, req.query.id)
    if (!id) return

    const user = await service.UpdateFamily(id, req.body)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not save family details.' })
  }
})

export default handler

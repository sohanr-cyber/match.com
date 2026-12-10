import { validateProfessionCategory } from '@/utility/professions'
import ExpectationService from '@/services/expectation-service'
import { isAuth } from '@/utils'
import resolveProfileUpdateTarget from '@/utility/resolve-profile-update-target'
import nextConnect from 'next-connect'

const handler = nextConnect()
handler.use(isAuth)

handler.get(async (req, res) => {
  try {
    const service = new ExpectationService()
    const userId = req.query.id
    const user = await service.FindExpectationByUserId(userId)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not load or save partner preferences.' })
  }
})


handler.put(async (req, res) => {
  try {
    const service = new ExpectationService()
    const id = await resolveProfileUpdateTarget(req, res, req.query.id)
    if (!id) return

    if (req.body.professionCategories !== undefined) {
      if (!Array.isArray(req.body.professionCategories)) throw new Error('Invalid profession categories')
      req.body.professionCategories.forEach(value => {
        if (!value) throw new Error('Invalid profession category')
        validateProfessionCategory(value)
      })
    }
    if (req.body.professionDetails !== undefined && (typeof req.body.professionDetails !== 'string' || req.body.professionDetails.length > 500)) {
      throw new Error('Invalid profession preferences')
    }
    const user = await service.UpdateExpectation(id, req.body)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not load or save partner preferences.' })
  }
})

export default handler

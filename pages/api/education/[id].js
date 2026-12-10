import { validateProfessionCategory } from '@/utility/professions'
import EducationService from '@/services/education-service'
import { isAuth } from '@/utils'
import resolveProfileUpdateTarget from '@/utility/resolve-profile-update-target'
import nextConnect from 'next-connect'

const handler = nextConnect()
handler.use(isAuth)

handler.get(async (req, res) => {
  try {
    const service = new EducationService()
    const userId = req.query.id
    const { data: user } = await service.FindEducationByUserId(userId)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not load or save education details.' })
  }
})



handler.put(async (req, res) => {
  try {
    const service = new EducationService()
    const id = await resolveProfileUpdateTarget(req, res, req.query.id)
    if (!id) return

    validateProfessionCategory(req.body.professionCategory)
    const user = await service.UpdateEducation(id, req.body)
    res.status(200).json(user)
  } catch (error) {
    return res.status(400).json({ error: 'Could not load or save education details.' })
  }
})

export default handler

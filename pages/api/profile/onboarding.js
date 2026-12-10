import db from '@/database/connection'
import User from '@/database/model/User'
import Physical from '@/database/model/Physical'
import Address from '@/database/model/Address'
import Education from '@/database/model/Education'
import Religion from '@/database/model/Religion'
import { isAuth } from '@/utils'
import { emptyOnboarding, beliefQuestions, validateOnboarding } from '@/utility/profile-onboarding'
import { educationSummary } from '@/utility/education'
import nextConnect from 'next-connect'

const handler = nextConnect({ onError: (error, req, res) => res.status(500).json({ error: 'SAVE_FAILED' }) })
handler.use(isAuth)
handler.use(async (req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store')
  await db.connect()
  const user = await User.findById(req.user._id).lean()
  if (!user) return res.status(401).json({ error: 'SESSION_EXPIRED' })
  if (!user.isVerified) return res.status(403).json({ error: 'VERIFY_PHONE_FIRST' })
  req.member = user
  return next()
})

handler.get(async (req, res) => {
  try {
    const id = req.member._id
    const [physical, address, education, religion] = await Promise.all([
      Physical.findOne({ user: id }).lean(), Address.findOne({ user: id }).lean(),
      Education.findOne({ user: id }).lean(), Religion.findOne({ user: id }).lean()
    ])
    const user = req.member
    const qualification = education?.entries?.[0]
    const height = user.height || physical?.height
    const details = { ...emptyOnboarding(),
      bornAt: user.bornAt ? new Date(user.bornAt).toISOString().slice(0, 10) : '',
      maritalStatus: user.maritalStatus || '', skinColor: user.skinColor || physical?.skinColor || '',
      heightFeet: height ? String(Math.floor(height / 12)) : '', heightInches: height ? String(height % 12) : '',
      blood: physical?.blood || '', professionCategory: user.professionCategory || '',
      city: user.city || address?.city || '', district: user.district || address?.district || '', upazilla: user.upazilla || address?.upazilla || '',
      educationType: qualification?.educationType || user.educationType || '',
      level: qualification?.level || user.education || '', studyStatus: qualification?.studyStatus || user.studyStatus || ''
    }
    for (const question of beliefQuestions) details[question.key] = religion?.[question.key] || ''
    return res.status(200).json({ details })
  } catch {
    return res.status(500).json({ error: 'LOAD_FAILED' })
  }
})

handler.put(async (req, res) => {
  let details
  try { details = validateOnboarding(req.body) } catch { return res.status(400).json({ error: 'INVALID_DETAILS' }) }
  try {
    const id = req.member._id
    await User.db.transaction(async session => {
      const existing = await Education.findOne({ user: id }).session(session).lean()
      const qualification = { ...(existing?.entries?.[0] || {}), educationType: details.educationType, level: details.level, studyStatus: details.studyStatus }
      const entries = [qualification, ...(existing?.entries?.slice(1) || [])]
      const summary = educationSummary(entries)
      const height = Number(details.heightFeet) * 12 + Number(details.heightInches)
      const location = { city: details.city, district: details.district, upazilla: details.upazilla }
      const userDetails = { bornAt: details.bornAt, maritalStatus: details.maritalStatus, height, skinColor: details.skinColor, professionCategory: details.professionCategory, ...location,
        educationType: summary.educationType, education: summary.education, studyStatus: summary.studyStatus }
      await User.updateOne({ _id: id }, { $set: userDetails }, { session, runValidators: true })
      const options = { session, upsert: true, runValidators: true }
      const physical = { height, skinColor: details.skinColor }
      // An unknown blood group does not replace an existing answer.
      if (details.blood) physical.blood = details.blood
      await Physical.updateOne({ user: id }, { $set: physical }, options)
      await Address.updateOne({ user: id }, { $set: location }, options)
      await Education.updateOne({ user: id }, { $set: { ...summary, entries } }, options)
      await Religion.updateOne({ user: id }, { $set: Object.fromEntries(beliefQuestions.map(question => [question.key, details[question.key]])) }, options)
    })
    return res.status(200).json({ saved: true })
  } catch {
    return res.status(500).json({ error: 'SAVE_FAILED' })
  }
})

export default handler

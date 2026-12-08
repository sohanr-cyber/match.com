import { getEducationEntries } from './education'

const hasValue = value => {
  if (value === null || value === undefined || value === '') return false
  if (typeof value === 'string') return value.trim() !== '' && !/^(not selected|select|choose one)$/i.test(value.trim())
  if (Array.isArray(value)) return value.some(hasValue)
  if (typeof value === 'number') return Number.isFinite(value) && value > 0
  return Boolean(value)
}

export function calculateProfileCompletion ({ user = {}, education = {}, physical = {}, religion = {}, address = {}, family = {}, expectation = {} }) {
  // Draft height inputs take precedence over the saved height, including cleared fields.
  const heightParts = record => ({
    feet: record.heightFeet ?? (record.height ? Math.floor(record.height / 12) : ''),
    inches: record.heightInches ?? (record.height ? record.height % 12 : '')
  })
  const basicHeight = heightParts(user)
  const physicalHeight = heightParts(physical)
  const hasInches = value => value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) < 12
  const educationEntries = getEducationEntries(education, user)
  const definitions = {
    basic: [user.name, user.bornAt, user.professionCategory || user.profession, user.skinColor, user.city, user.district, user.upazilla, user.maritalStatus, basicHeight.feet, hasInches(basicHeight.inches)],
    education: [education.professionCategory || education.profession || user.professionCategory || user.profession,
      ...educationEntries.flatMap(entry => [entry.educationType, entry.level, entry.studyStatus])],
    physical: [hasValue(physicalHeight.feet) && hasInches(physicalHeight.inches), physical.mass, physical.issue, physical.skinColor, physical.blood],
    religion: [religion.prayer, religion.outfit, religion.mahram, religion.sunnah, religion.dowry],
    address: [address.city, address.district, address.upazilla, address.location, address.phone, address.phone2, address.email],
    family: [family.familyDescription ?? (String(family.father ?? '').startsWith('পরিবারের তথ্য:\n') ? family.father.slice('পরিবারের তথ্য:\n'.length) : [family.father, family.mother, family.brother, family.sister].filter(Boolean).join(' ')), family.eStatus, family.agreement],
    expectation: [expectation.minAge, expectation.maxAge, expectation.educations, expectation.professionCategories?.length ? expectation.professionCategories : expectation.professions],
    others: []
  }
  const sections = Object.fromEntries(Object.entries(definitions).map(([key, values]) => {
    const total = values.length
    const completed = values.filter(hasValue).length
    const optional = total === 0
    return [key, { completed, total, percent: optional ? null : Math.round(completed / total * 100), complete: !optional && completed === total, optional }]
  }))
  const total = Object.values(sections).reduce((sum, section) => sum + section.total, 0)
  const completed = Object.values(sections).reduce((sum, section) => sum + section.completed, 0)
  return { sections, completed, total, percent: total ? Math.round(completed / total * 100) : 0 }
}

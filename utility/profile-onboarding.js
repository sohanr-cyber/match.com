import { maritalStatuses, skinColors } from '@/pages/api/auth/data'
import { professionCategoryValues } from '@/utility/professions'
import { divisions } from '@/utility/divisions'
import { districts } from '@/utility/districts'
import { selectableEducationTypes, getEducationLevels } from '@/utility/education'

export const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const beliefQuestions = [
  { key: 'prayer', bn: 'নামাজ আদায়ের অভ্যাস', en: 'Prayer habits', choices: [['নিয়মিত পাঁচ ওয়াক্ত পড়ি', 'I pray five times regularly'], ['নিয়মিত হওয়ার চেষ্টা করছি', 'I am working towards praying regularly']] },
  { key: 'outfit', bn: 'বাইরের পোশাক', en: 'Dress outside', choices: [['শালীন পোশাক পরি', 'I dress modestly'], ['পর্দা মেনে চলি', 'I observe purdah']] },
  { key: 'mahram', bn: 'মাহরাম–নন-মাহরামের সীমারেখা', en: 'Mahram boundaries', choices: [['মেনে চলি', 'I observe these boundaries'], ['মেনে চলার চেষ্টা করছি', 'I am working on observing these boundaries']] },
  { key: 'sunnah', bn: 'বিয়ের আয়োজন', en: 'Wedding arrangements', choices: [['ইসলামী নিয়মে বিয়ে করতে চাই', 'I would like to marry according to Islamic practice'], ['পরিবারের সঙ্গে আলোচনা করতে চাই', 'I would like to discuss this with my family']] },
  { key: 'dowry', bn: 'যৌতুক সম্পর্কে অবস্থান', en: 'Views on dowry', choices: [['যৌতুকের পক্ষে নই', 'I do not support dowry'], ['পরিবারের সঙ্গে আলোচনা করতে চাই', 'I would like to discuss this with my family']] }
]

export function locationDistricts (city) {
  return districts.find(record => record[String(city).toLowerCase()])?.[String(city).toLowerCase()]?.data || []
}

export const emptyOnboarding = () => ({ bornAt: '', maritalStatus: '', heightFeet: '', heightInches: '', skinColor: '', blood: '', professionCategory: '', city: '', district: '', upazilla: '', educationType: '', level: '', studyStatus: '', prayer: '', outfit: '', mahram: '', sunnah: '', dowry: '' })

// Validate selections on the server too; no account privileges or unrelated fields pass through.
export function validateOnboarding (input) {
  const value = emptyOnboarding()
  for (const key of Object.keys(value)) {
    if (typeof input?.[key] !== 'string' || input[key].length > 200) throw new Error('INVALID_DETAILS')
    value[key] = input[key].trim()
  }
  const validChoice = (choices, selection) => choices.includes(selection)
  const birth = new Date(value.bornAt + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.bornAt) || !Number.isFinite(birth.getTime()) || birth.toISOString().slice(0, 10) !== value.bornAt || birth >= new Date() || birth.getUTCFullYear() < 1900) throw new Error('INVALID_DETAILS')
  if (!validChoice(maritalStatuses, value.maritalStatus) || !validChoice(skinColors, value.skinColor) || !validChoice(professionCategoryValues, value.professionCategory)) throw new Error('INVALID_DETAILS')
  if (!/^[3-8]$/.test(value.heightFeet) || !/^(?:[0-9]|1[01])$/.test(value.heightInches) || (value.blood && !bloodGroups.includes(value.blood))) throw new Error('INVALID_DETAILS')
  const district = locationDistricts(value.city).find(record => record.district === value.district)
  if (!divisions.data.some(record => record.division === value.city) || !district?.upazilla.includes(value.upazilla)) throw new Error('INVALID_DETAILS')
  if (!selectableEducationTypes.some(option => option[0] === value.educationType) || !getEducationLevels(value.educationType).some(option => option[0] === value.level) || !['in_progress', 'completed'].includes(value.studyStatus)) throw new Error('INVALID_DETAILS')
  for (const question of beliefQuestions) {
    if (!question.choices.flat().includes(value[question.key])) throw new Error('INVALID_DETAILS')
  }
  return value
}

export const professionCategories = [
  { value: 'government', bn: 'সরকারি চাকরি', en: 'Government employment', legacy: ['Govt. Service Holder', 'BSC Cadre'] },
  { value: 'private', bn: 'বেসরকারি চাকরি', en: 'Private employment', legacy: ['Private Service Holder', 'Buying House Job'] },
  { value: 'business', bn: 'ব্যবসা / উদ্যোক্তা', en: 'Business / entrepreneur', legacy: ['Business', 'Industrialist', 'Owner'] },
  { value: 'self_employed', bn: 'ফ্রিল্যান্সিং / স্বনিয়োজিত', en: 'Freelancing / self-employed', legacy: ['Freelancer', 'Self Employed'] },
  { value: 'agriculture', bn: 'কৃষি / মৎস্য / পশুপালন', en: 'Agriculture / fisheries / livestock', legacy: [] },
  { value: 'student', bn: 'শিক্ষার্থী', en: 'Student', legacy: ['Student'] },
  { value: 'homemaker', bn: 'গৃহস্থালি ও পরিবার দেখাশোনা', en: 'Homemaking / family care', legacy: ['Homemaker'] },
  { value: 'not_working', bn: 'বর্তমানে কর্মরত নই / চাকরি খুঁজছি', en: 'Not currently working / seeking work', legacy: ['Unemployed'] },
  { value: 'retired', bn: 'অবসরপ্রাপ্ত', en: 'Retired', legacy: [] },
  { value: 'other', bn: 'অন্যান্য', en: 'Other', legacy: ['Other'] }
]

export const professionCategoryValues = professionCategories.map(category => category.value)

export function getProfessionCategory (profile = {}) {
  return profile.professionCategory || professionCategories.find(category => category.legacy.includes(profile.profession))?.value || ''
}

export function professionCategoryLabel (value, locale) {
  const category = professionCategories.find(category => category.value === value)
  return category ? category[locale === 'bn' ? 'bn' : 'en'] : ''
}

export function professionCategoryFilter (values) {
  const legacy = professionCategories.filter(category => values.includes(category.value)).flatMap(category => category.legacy)
  return { $or: [
    { professionCategory: { $in: values } },
    { professionCategory: { $in: [null, ''] }, profession: { $in: legacy } }
  ] }
}

export function validateProfessionCategory (value) {
  if (value !== undefined && value !== '' && !professionCategoryValues.includes(value)) {
    throw new Error('Choose a valid profession category')
  }
}

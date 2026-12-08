// Family fields remain compatible with the existing string-based API.
export const familyAwarenessOptions = [
  ['Family is aware', 'জানেন', 'They know'],
  ['Not yet discussed', 'এখনো আলোচনা হয়নি', 'Not yet discussed'],
  ['Discussion ongoing', 'আলোচনা চলছে', 'Discussion is ongoing'],
  ['Prefer not to say', 'এখন জানাতে চাই না', 'Prefer not to say']
]

export const familyEconomicOptions = [
  ['Lower Class', 'নিম্নবিত্ত', 'Lower income'],
  ['Lower Middle Class', 'নিম্ন-মধ্যবিত্ত', 'Lower middle income'],
  ['Middle Class', 'মধ্যবিত্ত', 'Middle income'],
  ['Higher Middle Class', 'উচ্চ-মধ্যবিত্ত', 'Upper middle income'],
  ['Higher Class', 'উচ্চবিত্ত', 'Higher income']
]

export function readSiblingInformation(value) {
  const saved = String(value ?? '').trim()
  if (/^(নেই|none)$/i.test(saved)) return { count: '0', details: '' }
  const [firstLine, ...remaining] = saved.split('\n')
  if (/^[0-9০-৯]+$/.test(firstLine.trim())) {
    const count = firstLine.trim().replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))
    return { count, details: remaining.join('\n').trim() }
  }
  // Legacy free-text descriptions are retained without guessing a count.
  return { count: '', details: saved }
}

// One source for the fields shown for each education pathway and level.
export const educationTypeOptions = [
  ['General', 'সাধারণ', 'General'],
  ['English Medium', 'ইংরেজি মাধ্যম', 'English medium'],
  ['Alia', 'মাদ্রাসা — আলিয়া', 'Madrasa — Alia'],
  ['Koumi', 'মাদ্রাসা — কওমি', 'Madrasa — Qawmi'],
  ['Technical', 'কারিগরি', 'Technical'],
  ['Other', 'অন্যান্য', 'Other'],
];
// Keep legacy pathways readable without offering them as new selections.
export const selectableEducationTypes = educationTypeOptions.filter(([value]) => value !== 'English Medium');

// value, Bengali label, English label, subject field, year/session field
const bachelor = ['Bachelors', 'স্নাতক', 'Bachelor’s', 'department', 'session'];
const master = ['Masters', 'স্নাতকোত্তর', 'Master’s', 'department', 'session'];
const doctorate = ['Doctorate', 'পিএইচডি', 'PhD', 'research', 'session'];
const levelOptions = {
  General: [
    ['SSC', 'SSC', 'SSC', 'group', 'year'],
    ['HSC', 'HSC', 'HSC', 'group', 'year'], bachelor, master, doctorate,
    ['Other', 'অন্যান্য', 'Other', 'subject', 'session'],
  ],
  'English Medium': [
    ['O Level', 'O Level', 'O Level', 'subjects', 'year'],
    ['A Level', 'A Level', 'A Level', 'subjects', 'year'], bachelor, master, doctorate,
  ],
  Alia: [
    ['Dakhil', 'দাখিল', 'Dakhil', 'group', 'year'],
    ['Alim', 'আলিম', 'Alim', 'group', 'year'],
    ['Fazil', 'ফাজিল', 'Fazil', 'subject', 'session'],
    ['Kamil', 'কামিল', 'Kamil', 'subject', 'session'],
  ],
  Koumi: [
    ['Ibtidaiyyah', 'ইবতিদাইয়্যাহ', 'Ibtidaiyyah', '', 'year'],
    ['Mutawassitah', 'মুতাওয়াসসিতাহ', 'Mutawassitah', '', 'year'],
    ['Sanabia', 'সানাবিয়া', 'Sanabia', '', 'year'],
    ['Fazilat', 'ফজিলত', 'Fazilat', '', 'session'],
    ['Takmil', 'তাকমিল / দাওরায়ে হাদিস', 'Takmil / Dawra-e-Hadith', '', 'session'],
    ['Takhassus', 'তাখাসসুস', 'Takhassus', 'specialization', 'session'],
  ],
  Technical: [
    ['SSC (Vocational)', 'SSC (ভোকেশনাল)', 'SSC (Vocational)', 'trade', 'year'],
    ['HSC (Vocational)', 'HSC (ভোকেশনাল)', 'HSC (Vocational)', 'trade', 'year'],
    ['Diploma', 'ডিপ্লোমা', 'Diploma', 'technology', 'session'], bachelor, master,
  ],
  Other: [['Other', 'অন্যান্য', 'Other', 'subject', 'session']],
};

export const educationFocusLabels = {
  group: ['গ্রুপ / বিভাগ', 'Group'], department: ['বিভাগ', 'Department'],
  subject: ['বিষয়', 'Subject'], subjects: ['বিষয়সমূহ', 'Subjects'],
  research: ['গবেষণার বিষয়', 'Research subject'], trade: ['ট্রেড', 'Trade'],
  technology: ['টেকনোলজি', 'Technology'], specialization: ['বিশেষায়নের বিষয়', 'Specialization'],
};
export const educationGroups = ['Science', 'Humanities', 'Business Studies', 'Other'];
export const educationGroupLabels = ['বিজ্ঞান', 'মানবিক', 'ব্যবসায় শিক্ষা', 'অন্যান্য'];

export function getEducationLevels(type) {
  return levelOptions[type] || [];
}
export function getEducationLevel(entry) {
  const exact = getEducationLevels(entry.educationType).find(option => option[0] === entry.level);
  if (exact) return exact;
  // Existing degree names still use the appropriate department/session fields.
  const legacyHigher = {
    BSC: bachelor, BBA: bachelor, 'B.Com': bachelor, 'B Pharm': bachelor,
    LLB: bachelor, MBBS: bachelor, MSC: master, MBA: master, 'M.Com': master,
    'M Pharm': master, LLM: master, MPhil: master,
    Diploma: ['Diploma', 'ডিপ্লোমা', 'Diploma', 'technology', 'session'],
  }[entry.level];
  return [entry.level, entry.level, entry.level, legacyHigher?.[3] || 'subject', legacyHigher?.[4] || 'session'];
}
export function educationTypeLabel(type, locale) {
  const option = educationTypeOptions.find(item => item[0] === type);
  return option ? option[locale === 'bn' ? 1 : 2] : type;
}
export function educationLevelLabel(entry, locale) {
  return getEducationLevel(entry)[locale === 'bn' ? 1 : 2];
}
export function emptyEducationEntry() {
  return { educationType: '', level: '', studyStatus: '', subject: '', institute: '', session: '', passingYear: '' };
}

export function getEducationEntries(education = {}, profile = {}) {
  if (education.entries?.length) return education.entries.map(entry => ({ ...entry }));
  // Preserve the saved qualification and details without inferring completion.
  return [{
    ...emptyEducationEntry(),
    educationType: profile.educationType || education.educationType || '',
    level: profile.education || education.education || '',
    studyStatus: education.studyStatus || '',
    subject: education.subject || '',
    institute: profile.institute || education.institute || '',
    session: profile.session || education.session || '',
  }];
}

export function validateEducationEntries(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('Add at least one qualification.');
  return entries.map(entry => {
    if (!entry || typeof entry !== 'object') throw new Error('Invalid qualification.');
    const result = {};
    for (const [key, maxLength] of Object.entries({ educationType: 80, level: 100, studyStatus: 20, subject: 150, institute: 150, session: 20, passingYear: 4 })) {
      const value = entry[key] ?? '';
      if (typeof value !== 'string' || value.length > maxLength) throw new Error('Invalid education field.');
      result[key] = value.trim();
    }
    if (!result.educationType || !result.level || !['in_progress', 'completed'].includes(result.studyStatus)) {
      throw new Error('Choose education type, level and study status for each qualification.');
    }
    const config = getEducationLevel(result);
    if (!config[3]) result.subject = '';
    if (config[4] !== 'session') result.session = '';
    if (result.studyStatus !== 'completed') result.passingYear = '';
    if (result.passingYear && !/^[0-9০-৯]{4}$/.test(result.passingYear)) throw new Error('Use a four-digit passing year.');
    return result;
  });
}

export function educationSummary(entries) {
  const recent = entries[0];
  return {
    education: recent.level, educationType: recent.educationType,
    institute: recent.institute, session: recent.session,
    studyStatus: recent.studyStatus, subject: recent.subject,
  };
}

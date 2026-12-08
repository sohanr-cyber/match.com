import { educationalStatus, institutes } from '@/pages/api/auth/data'

const commonEducation = ['Bachelors', 'Masters', 'HSC', 'SSC', 'BSC', 'BBA', 'MBA', 'Diploma']

export const latestEducationOptions = [
  ...commonEducation,
  ...educationalStatus.filter(option => !commonEducation.includes(option))
]

const instituteAliases = {
  'Ahsanullah University of Science & Technology': ['AUST'],
  'American International University - Bangladesh': ['AIUB'],
  'Asa University Bangladesh': ['ASAUB'],
  'Asian University of Bangladesh': ['AUB'],
  'Bangladesh Agricultural University': ['BAU'],
  'Bangladesh Open University': ['BOU'],
  'Bangladesh University': ['BU'],
  'Bangladesh University of Business & Technology': ['BUBT'],
  'Bangladesh University of Engineering and Technology': ['BUET', 'বুয়েট'],
  'Bangladesh University of Professionals': ['BUP'],
  'Bangladesh University of Textiles': ['BUTEX'],
  'Begum Rokeya University, Rangpur': ['BRUR'],
  'BGC Trust University, Bangladesh': ['BGCTUB'],
  'Brac University': ['BRACU'],
  'Chittagong Independent University': ['CIU'],
  'Chittagong University of Engineering and Technology': ['CUET'],
  'Comilla University': ['CoU'],
  'Daffodil International University': ['DIU'],
  'Dhaka International University': ['DIU'],
  'Dhaka University of Engineering and Technology': ['DUET'],
  'East Delta University': ['EDU'],
  'East West University': ['EWU'],
  'East-West University, Mohakhali': ['EWU'],
  'Green University of Bangladesh': ['GUB'],
  'Hajee Mohammad Danesh Science and Technology University': ['HSTU'],
  'Independent University, Bangladesh': ['IUB'],
  'International Islamic University Chittagong': ['IIUC'],
  'International University of Business Agriculture and Technology': ['IUBAT'],
  'Islamic University Kushtia': ['IU'],
  'Islamic University of Technology': ['IUT'],
  'Jagannath University': ['JnU'],
  'Jahangirnagar University': ['JU'],
  'Jatiya Kabi Kazi Nazrul Islam University': ['JKKNIU'],
  'Khulna University': ['KU'],
  'Khulna University of Engineering And Technology': ['KUET'],
  'Mawlana Bhashani Science And Technology University': ['MBSTU'],
  'Military Institute of Science and Technology': ['MIST'],
  'National University': ['NU', 'জাতীয় বিশ্ববিদ্যালয়'],
  'Noakhali University of Science and Technology': ['NSTU'],
  'Northern University Bangladesh': ['NUB'],
  'North South University': ['NSU'],
  'Pabna University of Science and Technology': ['PUST'],
  'Patuakhali Science and Technology University': ['PSTU'],
  'Rajshahi University of Engineering and Technology': ['RUET'],
  'Shahjalal University of Science and Technology': ['SUST'],
  'Southeast University': ['SEU'],
  'United International University': ['UIU'],
  'University of Asia Pacific, Dhanmondi': ['UAP'],
  'University of Chittagong': ['CU', 'Chittagong University'],
  'University of Development Alternative': ['UODA'],
  'University of Dhaka': ['DU', 'Dhaka University', 'ঢাকা বিশ্ববিদ্যালয়'],
  'University of Information Technology & Sciences': ['UITS'],
  'University of Liberal Arts': ['ULAB'],
  'University of Rajshahi': ['RU', 'Rajshahi University'],
  'University of Science & Technology Chittagong': ['USTC'],
  'World University of Bangladesh': ['WUB']
}

export const instituteOptions = institutes.map(name => {
  const [shortName, ...aliases] = instituteAliases[name] || []
  return {
    name,
    shortName: shortName?.toLowerCase(),
    label: shortName ? `${name} (${shortName})` : name,
    searchText: [name, shortName, ...aliases].filter(Boolean).join(' ').normalize().toLowerCase()
  }
})

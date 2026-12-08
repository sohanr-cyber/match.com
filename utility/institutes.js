import { institutes } from "@/pages/api/auth/data";

// Commonly used short names for institutions in Bangladesh.
const instituteShortNames = {
  "Ahsanullah University of Science & Technology": "AUST",
  "American International University - Bangladesh": "AIUB",
  "Asa University Bangladesh": "AUB",
  "Asian University of Bangladesh": "AUB",
  "Atish Dipankar University": "ADUST",
  "Bangabandhu Sheikh Mujibur Rahman Agricultural University": "BSMRAU",
  "Bangabandhu Sheikh Mujibur Rahman Medical University": "BSMMU",
  "Bangladesh Agricultural University": "BAU",
  "Bangladesh Open University": "BOU",
  "Bangladesh University": "BU",
  "Bangladesh University of Business & Technology": "BUBT",
  "Bangladesh University of Engineering and Technology": "BUET",
  "Bangladesh University of Professionals": "BUP",
  "Bangladesh University of Textiles": "BUTEX",
  "Begum Rokeya University, Rangpur": "BRUR",
  "BGC Trust University, Bangladesh": "BGCTUB",
  "Brac University": "BRACU",
  "Chittagong Independent University": "CIU",
  "Chittagong University of Engineering and Technology": "CUET",
  "City University": "CU",
  "Comilla University": "CoU",
  "Daffodil International University": "DIU",
  "Darul Ihsan University": "DIU",
  "Dhaka International University": "DIU",
  "Dhaka University of Engineering and Technology": "DUET",
  "East Delta University": "EDU",
  "Eastern University": "EU",
  "East West University": "EWU",
  "East-West University, Mohakhali": "EWU",
  "Green University of Bangladesh": "GUB",
  "Hajee Mohammad Danesh Science and Technology University": "HSTU",
  "IBAIS University": "IBAIS",
  "Independent University, Bangladesh": "IUB",
  "International Culture University": "ICU",
  "International Islamic University Chittagong": "IIUC",
  "International University of Business Agriculture and Technology": "IUBAT",
  "Islamic University Kushtia": "IU",
  "Islamic University of Technology": "IUT",
  "Jagannath University": "JnU",
  "Jahangirnagar University": "JU",
  "Jatiya Kabi Kazi Nazrul Islam University": "JKKNIU",
  "Khulna University": "KU",
  "Khulna University of Engineering And Technology": "KUET",
  "Leading University": "LU",
  "Manarat International University": "MIU",
  "Mawlana Bhashani Science And Technology University": "MBSTU",
  "Metropolitan University": "MU",
  "Military Institute of Science and Technology": "MIST",
  "National University": "NU",
  "Noakhali University of Science and Technology": "NSTU",
  "North East University Bangladesh": "NEUB",
  "Northern University Bangladesh": "NUB",
  "North South University": "NSU",
  "Pabna University of Science and Technology": "PUST",
  "Patuakhali Science and Technology University": "PSTU",
  "People's University of Bangladesh": "PUB",
  "Premier University": "PU",
  "Presidency University": "PU",
  "Queens University": "QU",
  "Rajshahi University of Engineering and Technology": "RUET",
  "Shahjalal University of Science and Technology": "SUST",
  "Southeast University": "SEU",
  "Southern University Bangladesh": "SUB",
  "Stamford University": "SU",
  "Sylhet Agricultural University": "SAU",
  "Sylhet Engineering College": "SEC",
  "Sylhet International University": "SIU",
  "United International University": "UIU",
  "University of Asia Pacific, Dhanmondi": "UAP",
  "University of Chittagong": "CU",
  "University of Development Alternative": "UODA",
  "University of Dhaka": "DU",
  "University of Information Technology & Sciences": "UITS",
  "University of Liberal Arts": "ULAB",
  "University of Rajshahi": "RU",
  "University of Science & Technology Chittagong": "USTC",
  "World University of Bangladesh": "WUB",
};

const normalizeInstitute = (value = "") =>
  value
    .trim()
    .replace(/\s*\([^)]*\)\s*$/, "")
    .toLowerCase();

const instituteByNormalizedName = new Map(
  institutes.map((name) => [normalizeInstitute(name), name]),
);

export const formatInstituteName = (value = "") => {
  const name = instituteByNormalizedName.get(normalizeInstitute(value)) || value;
  const shortName = instituteShortNames[name];
  return shortName && !value.trim().endsWith(`(${shortName})`)
    ? `${name} (${shortName})`
    : value;
};

export const getInstituteOptionLabel = (name) => {
  const shortName = instituteShortNames[name];
  return shortName ? `${name} (${shortName})` : name;
};

export const getInstituteOptions = () =>
  institutes.map((name) => ({ name, label: getInstituteOptionLabel(name) }));

export const instituteOptions = getInstituteOptions();


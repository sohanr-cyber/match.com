import React from 'react'
import StraightenRounded from '@mui/icons-material/StraightenRounded'
import MonitorWeightOutlined from '@mui/icons-material/MonitorWeightOutlined'
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined'
import PaletteOutlined from '@mui/icons-material/PaletteOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded'
import PlaceOutlined from '@mui/icons-material/PlaceOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import FamilyRestroomRounded from '@mui/icons-material/FamilyRestroomRounded'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded'
import EventOutlined from '@mui/icons-material/EventOutlined'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded'

const icons = {
  height: StraightenRounded, minHeight: StraightenRounded, maxHeight: StraightenRounded,
  weight: MonitorWeightOutlined, blood: WaterDropOutlined, color: PaletteOutlined,
  education: SchoolOutlined, ssc: SchoolOutlined, hsc: SchoolOutlined, hons: SchoolOutlined, master: SchoolOutlined, studyAfter: SchoolOutlined,
  ocupation: WorkOutlineRounded, jobAfter: WorkOutlineRounded, career: WorkOutlineRounded, skills: WorkOutlineRounded,
  income: PaymentsOutlined, mahr: PaymentsOutlined, eStatus: PaymentsOutlined,
  city: PlaceOutlined, district: PlaceOutlined, upazilla: PlaceOutlined, location: PlaceOutlined,
  email: EmailOutlined, phone: PhoneOutlined, phone2: PhoneOutlined,
  father: FamilyRestroomRounded, mother: FamilyRestroomRounded, brother: FamilyRestroomRounded, sister: FamilyRestroomRounded, members: FamilyRestroomRounded,
  quran: MenuBookOutlined, books: MenuBookOutlined, scholars: MenuBookOutlined,
  minAge: EventOutlined, maxAge: EventOutlined, agreement: CheckCircleOutlineRounded,
  prayer: FavoriteBorderRounded, piety: FavoriteBorderRounded, pr: FavoriteBorderRounded, interest: FavoriteBorderRounded,
  'শিক্ষার ধরন': SchoolOutlined, 'Education type': SchoolOutlined,
  'পড়াশোনার অবস্থা': SchoolOutlined, 'Study status': SchoolOutlined,
  'প্রতিষ্ঠান': SchoolOutlined, 'Institution': SchoolOutlined,
  'শুরুর সেশন': EventOutlined, 'Starting session': EventOutlined,
  'পাসের বছর': EventOutlined, 'Passing year': EventOutlined
}

export default function FieldIcon ({ field }) {
  const Icon = icons[field] || InfoOutlined
  return <Icon aria-hidden='true' className='profile-field-icon' style={{ color: ['height', 'weight', 'city', 'district', 'upazilla', 'location', 'phone', 'phone2', 'ocupation', 'career'].includes(field) ? 'var(--icon-teal)' : 'var(--icon-purple)' }} />
}

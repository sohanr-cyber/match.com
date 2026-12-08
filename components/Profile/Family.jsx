import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/FamilyRestroomRounded'
import React, { useState } from 'react'
import styles from '../../styles/Profile/Personal.module.css'
import { getText } from '@/Translation/profile'
import { familyAwarenessOptions, familyEconomicOptions, readSiblingInformation } from '@/utility/family-fields'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useRouter } from 'next/router'

const Family = ({ family = {}, ln, myProfile }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const text = (bangla, english) => ln === 'bn' ? bangla : english
  const optionLabel = (value, options) => {
    const option = options.find(([key]) => key === value)
    return option ? text(option[1], option[2]) : value
  }
  const siblingLabel = value => {
    const { count, details } = readSiblingInformation(value)
    if (count === '') return value
    const displayCount = ln === 'bn' ? count.replace(/[0-9]/g, digit => '০১২৩৪৫৬৭৮৯'[Number(digit)]) : count
    return [count === '0' ? text('নেই', 'None') : displayCount + text(' জন', ''), details].filter(Boolean).join('\n')
  }
  const prefix = 'পরিবারের তথ্য:\n'
  const combined = String(family?.father ?? '').startsWith(prefix)
  const rows = [
    ...(family?.familyDescription !== undefined && family?.familyDescription !== null ? [['members', text('পরিবারের সদস্যদের তথ্য', 'Family members'), family.familyDescription]] : combined ? [['members', text('পরিবারের সদস্যদের তথ্য', 'Family members'), family.father.slice(prefix.length)]] : [
    ['father', text('বাবার পেশা বা অবস্থা', "Father's occupation or situation"), family?.father],
    ['mother', text('মায়ের পেশা বা অবস্থা', "Mother's occupation or situation"), family?.mother],
    ['brother', text('ভাই', 'Brothers'), siblingLabel(family?.brother)],
    ['sister', text('বোন', 'Sisters'), siblingLabel(family?.sister)]
    ]),
    ['agreement', text('বিয়ের পরিকল্পনা সম্পর্কে পরিবার বা অভিভাবক', 'Family or guardian awareness of marriage plans'), optionLabel(family?.agreement, familyAwarenessOptions)],
    ['eStatus', text('পরিবারের আর্থিক অবস্থা', "Family's financial situation"), optionLabel(family?.eStatus, familyEconomicOptions)],
    ['rStatus', text('পরিবারের ধর্মীয় পরিবেশ', 'Religious environment in the family'), family?.rStatus],
    ['more', text('পরিবারের অন্য সদস্য বা অভিভাবকের তথ্য', 'Other family members or guardian details'), family?.more]
  ]

  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize='small' /></span><span>{getText('family', ln)}</span></div>
        <div className={styles.flex}>
          {myProfile && <button
            type='button'
            className={styles.updateIcon}
            aria-label={text('পারিবারিক তথ্য সম্পাদনা করুন', 'Edit family details')}
            onClick={() => router.push(`/profile/update/${router.query.id}?update=family`)}
          ><EditNoteIcon /></button>}
          <button type='button' className={styles.toggle} onClick={() => setOpen(previous => !previous)}
            aria-expanded={open} aria-label={text(open ? 'সেকশন বন্ধ করুন' : 'সেকশন খুলুন', open ? 'Close section' : 'Open section')}>
            {open ? '−' : '+'}
          </button>
        </div>
      </div>
      {open && <div className={styles.details}>
        {rows.filter(([, , value]) => value !== undefined && value !== null && String(value).trim() !== '').map(([key, label, value]) => (
          <div className={styles.flex} key={key}>
            <div className={styles.key}><FieldIcon field={key} />{label}</div>
            <div className={`${styles.value} ${styles.familyText}`}>{value}</div>
          </div>
        ))}
      </div>}
    </div>
  )
}

export default Family

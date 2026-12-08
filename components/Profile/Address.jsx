import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/PlaceRounded'
import React, { useState } from 'react'
import styles from '../../styles/Profile/Personal.module.css'
import { getText } from '@/Translation/profile'
import Ln from '../utils/Ln'
import { isAddressValid } from '@/utility/validator'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useRouter } from 'next/router'

const Address = ({ address, ln, myProfile }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.heading}
        style={!isAddressValid(address) ? { background: 'red' } : {}}
      >
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize="small" /></span><span>{getText('address', ln)}</span></div>
        <div className={styles.flex}>
          {myProfile && (
            <div
              className={styles.updateIcon}
              onClick={() =>
                router.push(`/profile/update/${router.query.id}?update=address`)
              }
            >
              <EditNoteIcon />
            </div>
          )}
          <button type="button" className={styles.toggle} onClick={() => setOpen(prev => !prev)} aria-expanded={open} aria-label={ln === "bn" ? (open ? "সেকশন বন্ধ করুন" : "সেকশন খুলুন") : (open ? "Close section" : "Open section")}>
            {open ? "−" : "+"}
          </button>
        </div>
      </div>
      {open && (
        <div className={styles.details}>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="city" />{getText('city', ln)} : </div>
            <div className={styles.value}>
              <Ln item={address?.city || '____'} />{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="district" />{getText('district', ln)} : </div>
            <div className={styles.value}>
              {' '}
              <Ln item={address?.district || '____'} />{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="upazilla" />{getText('upazilla', ln)} : </div>
            <div className={styles.value}>
              {' '}
              <Ln item={address?.upazilla || '____'} />{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="location" />{getText('location', ln)} : </div>
            <div className={styles.value}> {address?.location || '____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="email" />{getText('email', ln)} : </div>
            <div className={styles.email}> {address?.email || '____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="phone" />{getText('phone', ln)} : </div>
            <div className={styles.phone}> {address?.phone || '____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="phone2" />{getText('phone2', ln)} : </div>
            <div className={styles.phone1}> {address?.phone2 || '____'} </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Address

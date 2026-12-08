import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/FavoriteBorderRounded'
import { professionCategoryLabel } from '@/utility/professions'
import React, { useState } from 'react'
import styles from '../../styles/Profile/Personal.module.css'
import { getText } from '@/Translation/profile'
import { englishToBangla, heightToFeet } from '@/utils'
import Ln from '../utils/Ln'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'

const Expectation = ({ expectation, ln, myProfile }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const profileExpectation = expectation || {}
  const educations = Array.isArray(profileExpectation.educations) ? profileExpectation.educations : []
  const professions = Array.isArray(profileExpectation.professions) ? profileExpectation.professions : []

  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize="small" /></span><span>{getText('expectation', ln)} </span></div>
        <div className={styles.flex}>
          {myProfile && (
            <div
              className={styles.updateIcon}
              onClick={() =>
                router.push(
                  `/profile/update/${router.query.id}?update=expectation`
                )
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
            <div className={styles.key}><FieldIcon field="minAge" />{getText('minAge', ln)} : </div>
            <div className={styles.value}>
              {profileExpectation.minAge
                ? englishToBangla(profileExpectation.minAge)
                : '_____'}{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="maxAge" />{getText('maxAge', ln)} : </div>
            <div className={styles.value}>
              {profileExpectation.maxAge
                ? englishToBangla(profileExpectation.maxAge)
                : '_____'}{' '}
            </div>{' '}
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="minHeight" />{getText('minHeight', ln)} : </div>
            <div className={styles.value}>
              {profileExpectation.minHeight
                ? heightToFeet(profileExpectation.minHeight, ln)
                : '_____'}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="maxHeight" />{getText('maxHeight', ln)}: </div>
            <div className={styles.value}>
              {profileExpectation.maxHeight
                ? heightToFeet(profileExpectation.maxHeight, ln)
                : '_____'}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="city" />{getText('city', ln)}: </div>
            <div className={styles.value}> any </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="color" />{getText('color', ln)}: </div>
            <div className={styles.value}>
              {' '}
              {['white', 'brown'].map((i, index) => (
                <span key={index} style={{ margin: '0 10px 0 0 ' }}>
                  <Ln item={i} />{' '}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="education" /> {getText('education', ln)}: </div>
            <div className={styles.value}>
              {educations.map((item, index) => (
                <span key={index}>
                  <Ln item={item} /> &nbsp;
                </span>
              ))}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="ocupation" /> {getText('ocupation', ln)} </div>
            <div className={styles.value}>
              {' '}
              {(profileExpectation.professionCategories || []).map(item => <span key={item}>{professionCategoryLabel(item, ln)} &nbsp;</span>)}
              {profileExpectation.professionDetails && <p>{profileExpectation.professionDetails}</p>}
              {professions.map((item, index) => (
                <span key={index}>{item} &nbsp;</span>
              ))}{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="pr" /> {getText('pr', ln)}: </div>
            <div className={styles.value}>
              {profileExpectation.description || '_____'}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="moreE" /> {getText('moreE', ln)} </div>
            <div className={styles.value}>{profileExpectation.more || '_____'}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Expectation

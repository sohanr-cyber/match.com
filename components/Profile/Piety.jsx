import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/AutoStoriesRounded'
import React, { useState } from 'react'
import styles from '../../styles/Profile/Personal.module.css'
import { getText } from '@/Translation/profile'
import { isPersonalValid } from '@/utility/validator'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useRouter } from 'next/router'

const Piety = ({ religion, ln, user, myProfile }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.heading}
        style={!isPersonalValid(religion) ? { background: 'red' } : {}}
      >
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize="small" /></span><span>{getText('pr', ln)}</span></div>
        <div className={styles.flex}>
          {myProfile && (
            <div
              className={styles.updateIcon}
              onClick={() =>
                router.push(
                  `/profile/update/${router.query.id}?update=religion`,
                  undefined,
                  { scroll: true }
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
            <div className={styles.key}><FieldIcon field="prayer" /> {getText('prayer', ln)} </div>
            <div className={styles.value}>{religion?.prayer || '_____'}</div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="missing" />{getText('missing', ln)} </div>
            <div className={styles.value}>
              {religion?.missingPrayer || '_____'}{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="outfit" />{getText('outfit', ln)}</div>
            <div className={styles.value}>{religion?.outfit || '_____'}</div>
          </div>
          {user.gender == 'Male' && (
            <div className={styles.flex}>
              <div className={styles.key}><FieldIcon field="beard" />{getText('beard', ln)}</div>
              <div className={styles.value}>{religion?.beard || '_____'}</div>
            </div>
          )}

          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="quran" />{getText('quran', ln)} </div>
            <div className={styles.value}>
              {religion?.quranRecitation || '_____'}{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="books" />{getText('books', ln)} </div>
            <div className={styles.value}>{religion?.books || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="scholars" />{getText('scholars', ln)}: </div>
            <div className={styles.value}>{religion?.scholars || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="habit" />{getText('habit', ln)} </div>
            <div className={styles.value}>{religion?.badHabit || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="mahram" />{getText('mahram', ln)} </div>
            <div className={styles.value}>{religion?.mahram || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="mahr" />{getText('mahr', ln)}</div>
            <div className={styles.value}>{religion?.mahr || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="dowry" />{getText('dowry', ln)}</div>
            <div className={styles.value}>{religion?.dowry || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="sunnah" />{getText('sunnah', ln)}</div>
            <div className={styles.value}>{religion?.sunnah || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="good" /> {getText('good', ln)} </div>
            <div className={styles.value}>{religion?.piety || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="deeds" />{getText('deeds', ln)}: </div>
            <div className={styles.value}>{religion?.regularDeeds || '_____'} </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="interest" />{getText('interest', ln)}</div>
            <div className={styles.value}>{religion?.interest || '_____'} </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Piety

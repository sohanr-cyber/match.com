import FieldIcon from './FieldIcon'
import SectionIcon from '@mui/icons-material/MoreHorizRounded'
import React, { useState } from 'react'
import styles from '../../styles/Profile/Personal.module.css'
import { getText } from '@/Translation/profile'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useRouter } from 'next/router'

const Others = ({ data, ln, myProfile }) => {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.title}><span className={styles.sectionIcon}><SectionIcon fontSize="small" /></span><span>{getText('others', ln)}</span></div>
        <div className={styles.flex}>
          {myProfile && (
            <div
              className={styles.updateIcon}
              onClick={() =>
                router.push(`/profile/update/${router.query.id}?update=others`)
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
            <div className={styles.key}><FieldIcon field="InterestedInDivorced" />
              {getText('InterestedInDivorced', ln)}
            </div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'InterestedInDivorced')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="InterestedInDivorcedChild" />
              {getText('InterestedInDivorcedChild', ln)}
            </div>
            <div className={styles.value}>
              {' '}
              {data?.categories?.find(i => i == 'InterestedInDivorcedChild')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="student" />{getText('student', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'Student')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="studentWithJob" /> {getText('studentWithJob', ln)}</div>
            <div className={styles.value}>
              {' '}
              {data?.categories?.find(i => i == 'StudentWithJob')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="polynomy" /> {getText('polynomy', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'SecondWife')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>

          <div className={styles.flex}>
            <div className={styles.key}>
              <FieldIcon field='interestedInEmigrant' />
              {' '}
              {getText('interestedInEmigrant', ln)}
            </div>
            <div className={styles.value}>
              {' '}
              {data?.categories?.find(i => i == 'InterestedInEmigrant')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="emigrant" /> {getText('emigrant', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'Emigrant')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="orphan" /> {getText('orphan', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'Orphan')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="autism" /> {getText('autism', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'Autism')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="nulliparous" /> {getText('nulliparous', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'Nulliparous')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><FieldIcon field="newMuslim" /> {getText('newMuslim', ln)}</div>
            <div className={styles.value}>
              {data?.categories?.find(i => i == 'NewMuslim')
                ? getText('yes', ln)
                : getText('no', ln)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Others

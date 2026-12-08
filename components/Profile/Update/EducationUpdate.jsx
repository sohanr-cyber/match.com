import ProfessionFields from './ProfessionFields'
import { getProfessionCategory } from '@/utility/professions'
import React, { useRef, useState } from 'react'
import { useProfileSection } from '@/utility/use-profile-section'
import { showMissingRequiredFields } from '@/utility/profile-required-fields'
import styles from '@/styles/Profile/Update/Basic.module.css'
import {
  skinColors,
  bodyTypes,
  educationTypes,
  educationalStatus,
  institutes,
  sessions
} from '@/pages/api/auth/data'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import { finishLoading, startLoading } from '@/redux/stateSlice'
import axios from 'axios'
import Moment from 'react-moment/dist'
import { getText } from '@/Translation/profile'
import Ln from '@/components/utils/Ln'
import { englishToBangla } from '@/utils'
import { showSnackBar } from '@/redux/notistackSlice'
import { isEducationValid } from '@/utility/validator'
import { routes } from '@/utility/data'

const Education = ({ education: data, profile, setProfile, ln, onChange }) => {
  const [education, setEducation] = useProfileSection({ ...data, profession: profile.professionCategory ? profile.profession || '' : profile.profession || data.profession || '', professionCategory: getProfessionCategory(profile) }, onChange)
  const dispatch = useDispatch()
  const router = useRouter()
  const userInfo = useSelector(state => state.user.userInfo)
  const [error, setError] = useState('')
  const formRef = useRef(null)
  const update = async () => {
    if (showMissingRequiredFields(formRef.current, [
    {label:getText('educationType', ln),value:education.educationType},
    {label:ln === 'bn' ? 'কাজের ধরন' : 'Type of work',value:getProfessionCategory(education)},
    {label:getText('education', ln),value:education.education}
], ln)) return

    if (!isEducationValid(education)) {

            dispatch(
        showSnackBar({
          message: 'Fill All The Required Field!',
          option: {
            variant: 'error'
          }
        })
      )
      return
    }
    try {
      dispatch(startLoading())
      const { data } = await axios.put(
        `/api/education/${router.query.id}`,
        {
          ...education,
          professionCategory: getProfessionCategory(education)
        },
        {
          headers: {
            Authorization: 'Bearer ' + userInfo.token
          }
        }
      )
      console.log(data)
      setEducation(data)
      setProfile(previous => ({ ...previous, profession: data.profession, professionCategory: data.professionCategory }))

      dispatch(finishLoading())

      dispatch(
        showSnackBar({
          message: 'Updated Succesfully ',
          option: {
            variant: 'success'
          }
        })
      )

      const index = routes.findIndex(i => i.query == router.query.update)
      index + 1 >= routes.length
        ? router.push(`/profile/${router.query.id}`)
        : router.push(
            `/profile/update/${router.query.id}?update=${
              routes[index + 1]?.query
            }`
          )
    } catch (error) {
      dispatch(finishLoading())
      dispatch(
        showSnackBar({
          message: 'Something Went Wrong !',
          option: {
            variant: 'error'
          }
        })
      )
      console.log(error)
    }
  }
  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.left}>
          <span>3</span>
          <div className={styles.title}>{getText('ec', ln)}</div>
        </div>
        {education.updatedAt && (
          <div className={styles.right}>
            Updated <Moment fromNow>{education.updatedAt}</Moment>
          </div>
        )}
      </div>
      <form ref={formRef} className={styles.formContainer} onSubmit={e => { e.preventDefault(); update() }}>
        <div className={styles.field}>
          <label>
            {getText('educationType', ln)}({getText('required', ln)})
          </label>
          <div className={styles.options}>
            {educationTypes.map((item, index) => (
              <span
                onClick={() =>
                  setEducation({ ...education, educationType: education.educationType === item ? '' : item })
                }
                data-selected={Boolean(item == education.educationType)}
                key={index}
              >
                <Ln item={item} />{' '}
              </span>
            ))}
          </div>
        </div>

        <ProfessionFields value={education} onChange={setEducation} ln={ln} id='education-profession' />
        <div className={styles.field}>
          <label>{getText('skills', ln)}</label>
          <textarea
            type='text'
            value={education.skills}
            onChange={e =>
              setEducation({ ...education, skills: e.target.value })
            }
          ></textarea>
        </div>
        <div className={styles.field}>
          <label>{getText('income', ln)}</label>
          <input
            type='number'
            value={education.income}
            onChange={e =>
              setEducation({ ...education, income: e.target.value })
            }
          />
        </div>

        <div className={styles.field}>
          <label>{getText('sscUpdate', ln)}</label>
          <input
            type='text'
            value={education.ssc}
            onChange={e => setEducation({ ...education, ssc: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label>{getText('hscUpdate', ln)}</label>
          <input
            type='text'
            value={education.hsc}
            onChange={e => setEducation({ ...education, hsc: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label>{getText('honsUpdate', ln)}</label>
          <input
            type='text'
            value={education.hons}
            onChange={e => setEducation({ ...education, hons: e.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label>{getText('masterUpdate', ln)}</label>
          <input
            type='text'
            value={education.masters}
            onChange={e =>
              setEducation({ ...education, masters: e.target.value })
            }
          />
        </div>

        <div className={styles.field}>
          <label>{getText('uni', ln)}</label>
          <select
            onChange={e =>
              setEducation({ ...education, institute: e.target.value })
            }
          >
            {institutes.map((item, index) => (
              <option
                value={item}
                key={index}
                selected={education.institute == item ? true : false}
              >
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label>{getText('session', ln)}</label>
          <select
            onChange={e =>
              setEducation({ ...education, session: e.target.value })
            }
          >
            {sessions.map((item, index) => (
              <option
                value={item}
                key={index}
                selected={item == education.session ? true : false}
              >
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label>
            {getText('education', ln)} ({getText('required', ln)})
          </label>
          <div className={styles.options}>
            {educationalStatus.map((item, index) => (
              <span
                onClick={() => setEducation({ ...education, education: education.education === item ? '' : item })}
                data-selected={Boolean(item == education.education)}
                key={index}
              >
                <Ln item={item} />{' '}
              </span>
            ))}
          </div>
        </div>

        {profile.gender == 'Female' && (
          <>
            {' '}
            <div className={styles.field}>
              <label>{getText('jobAfter', ln)}</label>
              <input
                type='text'
                value={education.jobAfter}
                onChange={e =>
                  setEducation({ ...education, jobAfter: e.target.value })
                }
              />
            </div>
            <div className={styles.field}>
              <label>{getText('studyAfter', ln)}</label>
              <input
                type='text'
                value={education.studyAfter}
                onChange={e =>
                  setEducation({ ...education, studyAfter: e.target.value })
                }
              />
            </div>
          </>
        )}
        <div className={styles.field}>
          <label>{getText('moreEC', ln)}</label>
          <textarea
            type='text'
            value={education.more}
            onChange={e => setEducation({ ...education, more: e.target.value })}
          ></textarea>
        </div>
      </form>
      {error && <p style={{ color: 'red', fontSize: '90%' }}>{error}</p>}
      <button type="button" className={styles.save} onClick={() => update()}>
        {getText('save', ln)}
      </button>
    </div>
  )
}

export default Education

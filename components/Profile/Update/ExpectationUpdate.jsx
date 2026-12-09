import Slider from '@mui/material/Slider'
import { professionCategories } from '@/utility/professions'
import React, { useRef, useState } from 'react'
import { useProfileSection } from '@/utility/use-profile-section'
import { showMissingRequiredFields } from '@/utility/profile-required-fields'
import { isExpectationValid } from '@/utility/validator'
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
import { showSnackBar } from '@/redux/notistackSlice'
import { routes } from '@/utility/data'

const Basic = ({ expectation: data, ln, onChange }) => {
  const [expectation, setExpectation] = useProfileSection({
    ...data,
    minHeightFeet: data.minHeightFeet ?? (data.minHeight ? Math.floor(data.minHeight / 12) : ''),
    minHeightInches: data.minHeightInches ?? (data.minHeight ? data.minHeight % 12 : ''),
    maxHeightFeet: data.maxHeightFeet ?? (data.maxHeight ? Math.floor(data.maxHeight / 12) : ''),
    maxHeightInches: data.maxHeightInches ?? (data.maxHeight ? data.maxHeight % 12 : '')
  }, onChange)
  const dispatch = useDispatch()
  const router = useRouter()
  const userInfo = useSelector(state => state.user.userInfo)
  const [error, setError] = useState('')
  const formRef = useRef(null)
  const ageBounds = [Math.min(18, Number(expectation.minAge) || 18, Number(expectation.maxAge) || 18), Math.max(80, Number(expectation.minAge) || 80, Number(expectation.maxAge) || 80)]
  const ageRange = [Number(expectation.minAge) || 18, Number(expectation.maxAge) || 80].sort((a, b) => a - b)
  const heightBounds = [Math.min(48, Number(expectation.minHeight) || 48, Number(expectation.maxHeight) || 48), Math.max(84, Number(expectation.minHeight) || 84, Number(expectation.maxHeight) || 84)]
  const heightRange = [Number(expectation.minHeight) || 48, Number(expectation.maxHeight) || 84].sort((a, b) => a - b)
  const formatHeight = value => ln === 'bn'
    ? `${Math.floor(value / 12)} ফুট ${value % 12} ইঞ্চি`
    : `${Math.floor(value / 12)} ft ${value % 12} in`

  const update = async () => {
    if (showMissingRequiredFields(formRef.current, [
 {label:ln === 'bn' ? 'বয়সের সীমা *' : 'Age range *',value:expectation.minAge && expectation.maxAge},
 {label:getText('education', ln),value:expectation.educations},
 {label:getText('ocupation', ln),value:expectation.professionCategories?.length ? expectation.professionCategories : expectation.professions}
], ln)) return
    try {
      dispatch(startLoading())
      const { data } = await axios.put(
        `/api/expectation/${router.query.id}`,
        {
          ...expectation
        },
        {
          headers: {
            Authorization: 'Bearer ' + userInfo.token
          }
        }
      )

      setExpectation({
        ...data,
        maxHeightFeet: data.maxHeightFeet ?? (data.maxHeight ? Math.floor(data.maxHeight / 12) : ''),
        maxHeightInches: data.maxHeightInches ?? (data.maxHeight ? data.maxHeight % 12 : ''),
        minHeightFeet: data.minHeightFeet ?? (data.minHeight ? Math.floor(data.minHeight / 12) : ''),
        minHeightInches: data.minHeightInches ?? (data.minHeight ? data.minHeight % 12 : '')
      })
      dispatch(
        showSnackBar({
          message: 'Updated Succesfully ',
          option: {
            variant: 'success'
          }
        })
      )
      dispatch(finishLoading())
      const index = routes.findIndex(i => i.query == router.query.update)
      index + 1 >= routes.length
        ? router.push(`/profile/${router.query.id}`)
        : router.push(
            `/profile/update/${router.query.id}?update=${
              routes[index + 1]?.query
            }`
          )
    } catch (error) {
      dispatch(
        showSnackBar({
          message: 'Something Went Wrong !',
          option: {
            variant: 'error'
          }
        })
      )
      dispatch(finishLoading())
      console.log(error)
    }
  }

  return (
    <>
      <div className={styles.wrapper} >
        <div className={styles.heading}>
          <div className={styles.left}>
            <span>6</span>
            <div className={styles.title}>{getText('expectation', ln)}</div>
          </div>
          {expectation.updatedAt && (
            <div className={styles.right}>
              Updated <Moment fromNow>{expectation.updatedAt}</Moment>
            </div>
          )}
        </div>
        <form ref={formRef} className={styles.formContainer} onSubmit={e => { e.preventDefault(); update() }}>
          <div className={`${styles.field} ${styles.rangeCard}`}>
            <label>{ln === 'bn' ? 'বয়সের সীমা' : 'Age range'} *</label>
            <div className={styles.rangeValues}><span>{getText('minAge', ln)}: {expectation.minAge || '—'}</span><span>{getText('maxAge', ln)}: {expectation.maxAge || '—'}</span></div>
            <Slider value={ageRange} min={ageBounds[0]} max={ageBounds[1]} disableSwap
              getAriaLabel={index => index === 0 ? getText('minAge', ln) : getText('maxAge', ln)}
              getAriaValueText={value => ln === 'bn' ? `${value} বছর` : `${value} years`}
              onChange={(_, value) => setExpectation(previous => ({ ...previous, minAge: value[0], maxAge: value[1] }))} />
            {(!expectation.minAge || !expectation.maxAge) && <button type='button' className={styles.rangeSelect}
              onClick={() => setExpectation(previous => ({ ...previous, minAge: ageRange[0], maxAge: ageRange[1] }))}>
              {ln === 'bn' ? 'এই সীমা নির্বাচন করুন' : 'Select this range'}</button>}
          </div>
          <div className={`${styles.field} ${styles.rangeCard}`}>
            <label>{ln === 'bn' ? 'উচ্চতার সীমা (ঐচ্ছিক)' : 'Height range (optional)'}</label>
            <div className={styles.rangeValues}><span>{getText('minHeight', ln)}: {expectation.minHeight != null ? formatHeight(expectation.minHeight) : '—'}</span><span>{getText('maxHeight', ln)}: {expectation.maxHeight != null ? formatHeight(expectation.maxHeight) : '—'}</span></div>
            <Slider value={heightRange} min={heightBounds[0]} max={heightBounds[1]} disableSwap
              getAriaLabel={index => index === 0 ? getText('minHeight', ln) : getText('maxHeight', ln)}
              getAriaValueText={formatHeight}
              onChange={(_, value) => setExpectation(previous => ({ ...previous, minHeight: value[0], maxHeight: value[1] }))} />
            {(expectation.minHeight == null || expectation.maxHeight == null) && <button type='button' className={styles.rangeSelect}
              onClick={() => setExpectation(previous => ({ ...previous, minHeight: heightRange[0], maxHeight: heightRange[1] }))}>
              {ln === 'bn' ? 'এই সীমা নির্বাচন করুন' : 'Select this range'}</button>}
            {(expectation.minHeight != null || expectation.maxHeight != null) && <button type='button' className={styles.rangeSelect}
              onClick={() => setExpectation(previous => ({ ...previous, minHeight: null, maxHeight: null }))}>
              {ln === 'bn' ? 'উচ্চতার পছন্দ সরান' : 'Clear height preference'}</button>}
          </div>
          <div className={styles.field}>
            <label>{getText('bodyType', ln)}</label>
            <div className={styles.options}>
              {bodyTypes.map((item, index) => (
                <span
                  data-selected={Boolean((expectation.bodyTypes || []).find(i => i == item))}
                  key={index}
                  onClick={() =>
                    setExpectation({
                      ...expectation,
                      bodyTypes: (expectation.bodyTypes || []).find(i => i == item)
                        ? (expectation.bodyTypes || []).filter(i => i != item)
                        : [...(expectation.bodyTypes || []), item]
                    })
                  }
                >
                  <Ln item={item} />
                </span>
              ))}
            </div>
          </div>
          <div className={styles.field}>
            <label>{getText('color', ln)}</label>
            <div className={styles.options}>
              {skinColors.map((item, index) => (
                <span
                  data-selected={Boolean((expectation.skinColors || []).find(i => i == item))}
                  key={index}
                  onClick={() =>
                    setExpectation({
                      ...expectation,
                      skinColors: (expectation.skinColors || []).find(i => i == item)
                        ? (expectation.skinColors || []).filter(i => i != item)
                        : [...(expectation.skinColors || []), item]
                    })
                  }
                >
                  <Ln item={item} />{' '}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor='expected-profession-category'>{getText('ocupation', ln)}</label>
            <select id='expected-profession-category' value='' onChange={event => {
              const selected = event.target.value
              if (selected) setExpectation(previous => ({
                ...previous,
                professionCategories: [...(previous.professionCategories || []), selected]
              }))
            }}>
              <option value=''>{ln === 'bn' ? 'কাজের ধরন বেছে নিন' : 'Choose a type of work'}</option>
              {professionCategories.map(item => (
                <option key={item.value} value={item.value} disabled={(expectation.professionCategories || []).includes(item.value)}>
                  {ln === 'bn' ? item.bn : item.en}{(expectation.professionCategories || []).includes(item.value) ? (ln === 'bn' ? ' (নির্বাচিত)' : ' (selected)') : ''}
                </option>
              ))}
            </select>
            <div className={styles.options}>
              {professionCategories.filter(item => (expectation.professionCategories || []).includes(item.value)).map(item => {
                const label = ln === 'bn' ? item.bn : item.en
                return <button type='button' key={item.value} data-selected='true'
                  aria-label={ln === 'bn' ? `${label} সরান` : `Remove ${label}`}
                  onClick={() => setExpectation(previous => ({ ...previous, professionCategories: previous.professionCategories.filter(value => value !== item.value) }))}>
                  {label} ×
                </button>
              })}
            </div>
            {(expectation.professions || []).length > 0 && <>
              <small>{ln === 'bn' ? 'আগের পেশার পছন্দগুলো' : 'Previously selected professions'}</small>
              <div className={styles.options}>
                {expectation.professions.map(item => <button type='button' key={item} aria-label={`${item} ×`}
                  onClick={() => setExpectation({ ...expectation, professions: expectation.professions.filter(value => value !== item) })}>
                  <Ln item={item} /> ×
                </button>)}
              </div>
            </>}
          </div>
          <div className={styles.field}>
            <label htmlFor='expected-profession-details'>{ln === 'bn' ? 'নির্দিষ্ট পেশার পছন্দ (ঐচ্ছিক)' : 'Specific profession preferences (optional)'}</label>
            <input id='expected-profession-details' maxLength={500} value={expectation.professionDetails || ''}
              placeholder={ln === 'bn' ? 'যেমন শিক্ষক, চিকিৎসক, ইঞ্জিনিয়ার' : 'e.g. Teacher, doctor, engineer'}
              onChange={event => setExpectation({ ...expectation, professionDetails: event.target.value })} />
          </div>
          <div className={styles.field}>
            <label>{getText('educationType', ln)}</label>
            <div className={styles.options}>
              {educationTypes.map((item, index) => (
                <span
                  data-selected={Boolean(expectation.educationTypes?.find(i => i == item))}
                  onClick={() =>
                    setExpectation({
                      ...expectation,
                      educationTypes: expectation.educationTypes?.find(
                        i => i == item
                      )
                        ? expectation.educationTypes?.filter(i => i != item)
                        : [...(expectation.educationTypes || []), item]
                    })
                  }
                  key={index}
                >
                  <Ln item={item} />{' '}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.field}>
            <label>{getText('education', ln)}</label>
            <div className={styles.options}>
              {educationalStatus.map((item, index) => (
                <span
                  data-selected={Boolean(expectation.educations?.find(i => i == item))}
                  onClick={() =>
                    setExpectation({
                      ...expectation,
                      educations: expectation.educations?.find(i => i == item)
                        ? expectation.educations?.filter(i => i != item)
                        : [...(expectation.educations || []), item]
                    })
                  }
                  key={index}
                >
                  <Ln item={item} />{' '}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.field}>
            <label>{getText('piety', ln)}</label>
            <textarea
              value={expectation.description}
              onChange={e =>
                setExpectation({ ...expectation, description: e.target.value })
              }
            ></textarea>
          </div>
          <div className={styles.field}>
            <label>{getText('moreE', ln)}</label>
            <textarea
              value={expectation.more}
              onChange={e =>
                setExpectation({ ...expectation, more: e.target.value })
              }
            ></textarea>
          </div>
        </form>
        {error && <p style={{ color: 'var(--status-error)', fontSize: '90%' }}>{error}</p>}
        <button type="button" className={styles.save} onClick={() => update()}>
          {getText('save', ln)}
        </button>
      </div>
    </>
  )
}

export default Basic

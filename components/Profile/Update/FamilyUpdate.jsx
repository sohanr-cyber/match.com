import React, { useRef } from 'react'
import { useProfileSection } from '@/utility/use-profile-section'
import { showMissingRequiredFields } from '@/utility/profile-required-fields'
import { familyEconomicOptions } from '@/utility/family-fields'
import styles from '@/styles/Profile/Update/Basic.module.css'
import { finishLoading, startLoading } from '@/redux/stateSlice'
import { useRouter } from 'next/router'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import Moment from 'react-moment/dist'
import { getText } from '@/Translation/profile'
import { showSnackBar } from '@/redux/notistackSlice'
import { routes } from '@/utility/data'

const FamilyUpdate = ({ family: data, ln, onChange }) => {
  const [family, setFamily] = useProfileSection({ ...data }, onChange)
  const dispatch = useDispatch()
  const router = useRouter()
  const userInfo = useSelector(state => state.user.userInfo)
  const formRef = useRef(null)
  const text = (bangla, english) => ln === 'bn' ? bangla : english

  const familyPrefix = 'পরিবারের তথ্য:\n'
  const isCombined = String(family.father ?? '').startsWith(familyPrefix)
  const familyDescription = family.familyDescription ?? (isCombined ? family.father.slice(familyPrefix.length) : [
    family.father && `বাবা: ${family.father}`,
    family.mother && `মা: ${family.mother}`,
    family.brother && `ভাই: ${family.brother}`,
    family.sister && `বোন: ${family.sister}`
  ].filter(Boolean).join('\n'))

  const labels = {
    familyDescription: text('বাবা, মা, ভাই ও বোন সম্পর্কে', 'About your parents and siblings'),
    eStatus: text('পরিবারের আর্থিক অবস্থা', "Family's financial situation"),
    agreement: text('পরিবার বা অভিভাবক আপনার বিয়ের পরিকল্পনা সম্পর্কে জানেন কি?', 'Does your family or guardian know about your marriage plans?')
  }

  const update = async () => {
    if (showMissingRequiredFields(formRef.current, Object.entries(labels).map(([key, label]) => ({
      label: label + ' *',
      value: key === 'familyDescription' ? familyDescription.trim() : String(family[key] ?? '').trim()
    })), ln)) return
    if (!formRef.current.reportValidity()) return

    try {
      dispatch(startLoading())
      const { data } = await axios.put(
        `/api/family/${router.query.id}`,
        { ...family, familyDescription },
        { headers: { Authorization: 'Bearer ' + userInfo.token } }
      )
      setFamily(data)
      dispatch(showSnackBar({
        message: text('পারিবারিক তথ্য সংরক্ষণ হয়েছে', 'Family details saved'),
        option: { variant: 'success' }
      }))
      const index = routes.findIndex(item => item.query === router.query.update)
      router.push(index + 1 >= routes.length
        ? `/profile/${router.query.id}`
        : `/profile/update/${router.query.id}?update=${routes[index + 1]?.query}`)
    } catch (error) {
      dispatch(showSnackBar({
        message: text('তথ্য সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', 'Could not save. Please try again.'),
        option: { variant: 'error' }
      }))
    } finally {
      dispatch(finishLoading())
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.left}>
          <span>7</span>
          <div className={styles.title}>{getText('family', ln)}</div>
        </div>
        {family.updatedAt && <div className={styles.right}>
          {text('হালনাগাদ', 'Updated')} <Moment fromNow>{family.updatedAt}</Moment>
        </div>}
      </div>
      <form ref={formRef} className={styles.familyForm} noValidate onSubmit={event => { event.preventDefault(); update() }}>
        <p className={styles.familyIntro}>{text(
          'তারকা (*) চিহ্নিত তথ্যগুলো পূরণ করুন।',
          'Complete the fields marked *.'
        )}</p>
        <div className={styles.field}>
          <label htmlFor='family-members'>{labels.familyDescription} *</label>
          <textarea id='family-members' required rows={5}
            value={familyDescription}
            placeholder={text('বাবা, মা, ভাই ও বোন সম্পর্কে যা জানাতে চান লিখুন।', 'Share what you wish about your parents and siblings.')}
            onChange={event => setFamily(previous => ({ ...previous, familyDescription: event.target.value }))}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor='family-agreement'>{labels.agreement} *</label>
          <textarea id='family-agreement' required rows={2} value={family.agreement ?? ''}
            onChange={event => setFamily(previous => ({ ...previous, agreement: event.target.value }))} />
        </div>
        <div className={styles.field}>
          <label htmlFor='family-eStatus'>{labels.eStatus} *</label>
          <select id='family-eStatus' required value={family.eStatus ?? ''}
            onChange={event => setFamily(previous => ({ ...previous, eStatus: event.target.value }))}>
            <option value=''>{text('বেছে নিন', 'Choose one')}</option>
            {family.eStatus && !familyEconomicOptions.some(([value]) => value === family.eStatus) &&
              <option value={family.eStatus}>{family.eStatus}</option>}
            {familyEconomicOptions.map(([value, bangla, english]) => <option key={value} value={value}>{text(bangla, english)}</option>)}
          </select>
        </div>
        <details className={styles.familyOptional}>
          <summary>{text('পরিবার সম্পর্কে আরও কিছু (ঐচ্ছিক)', 'More about your family (optional)')}</summary>
          <div className={styles.familyGrid}>
            <div className={styles.field}>
              <label htmlFor='family-rStatus'>{text('পরিবারের ধর্মীয় পরিবেশ', 'Religious environment in the family')} <span className={styles.optionalLabel}>{text('(ঐচ্ছিক)', '(optional)')}</span></label>
              <textarea id='family-rStatus' rows={2} value={family.rStatus ?? ''}
                onChange={event => setFamily(previous => ({ ...previous, rStatus: event.target.value }))} />
            </div>

            <div className={`${styles.field} ${styles.familyFullWidth}`}>
              <label htmlFor='family-more'>{text('পরিবারের অন্য সদস্য বা অভিভাবকের তথ্য', 'Other family members or guardian details')} <span className={styles.optionalLabel}>{text('(ঐচ্ছিক)', '(optional)')}</span></label>
              <textarea id='family-more' rows={2} value={family.more ?? ''}
                placeholder={text('যেমন অভিভাবকের সঙ্গে সম্পর্ক বা প্রাসঙ্গিক পারিবারিক তথ্য', 'For example, your relationship to your guardian or relevant family details')}
                onChange={event => setFamily(previous => ({ ...previous, more: event.target.value }))} />
            </div>
          </div>
        </details>
      </form>
      <button type='button' className={styles.save} onClick={update}>{getText('save', ln)}</button>
    </div>
  )
}

export default FamilyUpdate

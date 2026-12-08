import React, { useRef } from 'react'
import { useProfileSection } from '@/utility/use-profile-section'
import { showMissingRequiredFields } from '@/utility/profile-required-fields'
import styles from '@/styles/Profile/Update/Basic.module.css'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import axios from 'axios'
import { finishLoading, startLoading } from '@/redux/stateSlice'
import Moment from 'react-moment/dist'
import { getText } from '@/Translation/profile'
import { showSnackBar } from '@/redux/notistackSlice'
import { routes } from '@/utility/data'

const requiredQuestions = [
  {
    key: 'prayer',
    bn: 'আপনার নামাজ আদায়ের অভ্যাস কেমন?',
    en: 'What are your prayer habits?',
    choices: [
      ['নিয়মিত পাঁচ ওয়াক্ত পড়ি', 'I pray five times regularly'],
      ['নিয়মিত হওয়ার চেষ্টা করছি', 'I am working towards praying regularly']
    ]
  },
  {
    key: 'outfit',
    bn: 'বাইরে সাধারণত কী ধরনের পোশাক পরেন?',
    en: 'How do you usually dress outside?',
    choices: [
      ['শালীন পোশাক পরি', 'I dress modestly'],
      ['পর্দা মেনে চলি', 'I observe purdah']
    ]
  },
  {
    key: 'mahram',
    bn: 'মাহরাম–নন-মাহরামের সীমারেখা কীভাবে মেনে চলেন?',
    en: 'How do you observe mahram and non-mahram boundaries?',
    choices: [
      ['মেনে চলি', 'I observe these boundaries'],
      ['মেনে চলার চেষ্টা করছি', 'I am working on observing these boundaries']
    ]
  },
  {
    key: 'sunnah',
    bn: 'বিয়ের আয়োজন ও ইসলামী রীতি নিয়ে আপনার ভাবনা কী?',
    en: 'What are your thoughts on wedding arrangements and Islamic practice?',
    choices: [
      ['ইসলামী নিয়মে বিয়ে করতে চাই', 'I would like to marry according to Islamic practice'],
      ['পরিবারের সঙ্গে আলোচনা করতে চাই', 'I would like to discuss this with my family']
    ]
  },
  {
    key: 'dowry',
    bn: 'যৌতুক সম্পর্কে আপনার অবস্থান কী?',
    en: 'What are your views on dowry?',
    choices: [
      ['যৌতুকের পক্ষে নই', 'I do not support dowry'],
      ['পরিবারের সঙ্গে আলোচনা করতে চাই', 'I would like to discuss this with my family']
    ]
  }
]

const optionalQuestions = [
  ['quranRecitation', 'কোরআন তিলাওয়াত', 'Quran recitation'],
  ['regularDeeds', 'নিয়মিত সুন্নত ও নফল আমল', 'Regular Sunnah and voluntary practices'],
  ['books', 'পড়া ইসলামিক বই', 'Islamic books you have read'],
  ['scholars', 'প্রিয় আলেম বা শায়েখ', 'Scholars you follow']
]

const Religion = ({ religion: data, ln, user, onChange }) => {
  const [religion, setReligion] = useProfileSection({ ...data }, onChange)
  const dispatch = useDispatch()
  const router = useRouter()
  const userInfo = useSelector(state => state.user.userInfo)
  const formRef = useRef(null)
  const bn = ln === 'bn'
  const text = (bangla, english) => bn ? bangla : english

  const update = async () => {
    if (showMissingRequiredFields(formRef.current, requiredQuestions.map(question => ({
      label: text(question.bn, question.en) + ' *',
      value: religion[question.key]?.trim()
    })), ln)) return
    if (!formRef.current.reportValidity()) return

    try {
      dispatch(startLoading())
      const { data } = await axios.put(
        `/api/religion/${router.query.id}`,
        { ...religion },
        { headers: { Authorization: 'Bearer ' + userInfo.token } }
      )
      setReligion(data)
      dispatch(showSnackBar({
        message: text('তথ্য সংরক্ষণ হয়েছে', 'Details saved'),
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

  const optionalField = ([key, bangla, english, placeholderBn, placeholderEn]) => (
    <div className={styles.field} key={key}>
      <label htmlFor={`religion-${key}`}>{text(bangla, english)} <span className={styles.optionalLabel}>{text('(ঐচ্ছিক)', '(optional)')}</span></label>
      <textarea
        id={`religion-${key}`}
        rows={2}
        value={religion[key] ?? ''}
        placeholder={text(placeholderBn, placeholderEn)}
        onChange={event => setReligion({ ...religion, [key]: event.target.value })}
      />
    </div>
  )

  const requiredField = question => (
    <div className={styles.field} key={question.key}>
      <label htmlFor={`religion-${question.key}`}>{text(question.bn, question.en)} *</label>
      <div className={styles.quickChoices} role='group' aria-label={text(question.bn, question.en)}>
        {question.choices.map(([bangla, english]) => {
          const answer = text(bangla, english)
          return <button
            key={english}
            type='button'
            aria-pressed={religion[question.key] === answer}
            data-selected={religion[question.key] === answer}
            onClick={() => setReligion({ ...religion, [question.key]: answer })}
          >{answer}</button>
        })}
      </div>
      <textarea
        id={`religion-${question.key}`}
        required
        rows={2}
        value={religion[question.key] ?? ''}
        placeholder={text('নিজের ভাষায় লিখুন…', 'Write in your own words…')}
        onChange={event => setReligion({ ...religion, [question.key]: event.target.value })}
      />
      {question.key === 'prayer' && <details className={styles.prayerNote}>
        <summary>{text('নামাজের অভ্যাস নিয়ে আরও কিছু (ঐচ্ছিক)', 'More about your prayer habits (optional)')}</summary>
        {optionalField(['missingPrayer', 'নামাজ বাদ যাওয়া সম্পর্কে কিছু জানাতে চাইলে', 'Anything you would like to share about missed prayers'])}
      </details>}
    </div>
  )

  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <div className={styles.left}>
          <span>5</span>
          <div className={styles.title}>{getText('pr', ln)}</div>
        </div>
        {religion.updatedAt && <div className={styles.right}>
          {text('হালনাগাদ', 'Updated')} <Moment fromNow>{religion.updatedAt}</Moment>
        </div>}
      </div>
      <form
        ref={formRef}
        className={styles.religionForm}
        noValidate
        onSubmit={event => { event.preventDefault(); update() }}
      >
        <p className={styles.religionIntro}>{text(
          'তারকা (*) চিহ্নিত পাঁচটি প্রশ্নের উত্তর দিন। সংক্ষিপ্ত উত্তর বেছে নিতে পারেন অথবা নিজের ভাষায় লিখতে পারেন।',
          'Answer the five questions marked *. Choose a quick answer or write in your own words.'
        )}</p>
        <fieldset className={styles.religionAbout}>
          <legend>{text('ধর্মীয় চর্চা', 'Religious practice')}</legend>
          <div className={styles.religionQuestionGrid}>
            {requiredQuestions.slice(0, 3).map(requiredField)}
          </div>
        </fieldset>
        <fieldset className={styles.religionAbout}>
          <legend>{text('নিজের পরিচয় ও জীবনযাপন', 'About you and your lifestyle')}</legend>
          <div className={styles.religionOptionalGrid}>
            {optionalField(['piety', 'নিজের স্বভাব, জীবনযাপন ও মূল্যবোধ সম্পর্কে বলুন', 'Tell us about your personality, lifestyle and values',
              'যেমন শান্ত স্বভাবের, পরিবারকে সময় দিতে ভালোবাসি…', 'For example, easygoing and enjoy spending time with family…'])}
            {optionalField(['interest', 'আপনার শখ, আগ্রহ ও স্বপ্ন কী কী?', 'What are your hobbies, interests and hopes?',
              'যেমন বই পড়া, ভ্রমণ, বাগান করা…', 'For example, reading, travelling or gardening…'])}
            {optionalField(['badHabit', 'ধূমপান বা নেশাজাতীয় দ্রব্যের অভ্যাস আছে কি?', 'Do you smoke or use substances?'])}
          </div>
        </fieldset>
        <fieldset className={styles.religionAbout}>
          <legend>{text('বিয়ে নিয়ে ভাবনা', 'Thoughts on marriage')}</legend>
          <div className={styles.religionQuestionGrid}>
            {requiredQuestions.slice(3).map(requiredField)}
            {optionalField(['mahr', 'দেনমোহর নিয়ে কোনো প্রত্যাশা জানাতে চান?', 'Would you like to share any expectations about mahr?'])}
          </div>
        </fieldset>
        <details className={styles.religionOptional}>
          <summary>{text('ধর্মীয় চর্চার বিস্তারিত (ঐচ্ছিক)', 'More about your religious practice (optional)')}</summary>
          <div className={styles.religionOptionalGrid}>
            {optionalQuestions.map(optionalField)}
            {user?.gender === 'Male' && optionalField(['beard', 'দাড়ি সম্পর্কে', 'About your beard'])}
          </div>
        </details>
      </form>
      <button type='button' className={styles.save} onClick={update}>{getText('save', ln)}</button>
    </div>
  )
}

export default Religion

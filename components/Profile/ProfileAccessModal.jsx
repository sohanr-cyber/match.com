import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import Link from 'next/link'
import { login } from '@/redux/userSlice'
import { normalizePhone } from '@/utility/phone'
import { authMessage } from '@/utility/authMessages'
import { divisions } from '@/utility/divisions'
import { maritalStatuses, skinColors } from '@/pages/api/auth/data'
import { professionCategories } from '@/utility/professions'
import { selectableEducationTypes, getEducationLevels } from '@/utility/education'
import { emptyOnboarding, locationDistricts, bloodGroups, beliefQuestions } from '@/utility/profile-onboarding'
import Ln from '@/components/utils/Ln'
import styles from '@/styles/Profile/AccessModal.module.css'
import authStyles from '@/styles/Signin.module.css'
import AuthFrame from '@/components/AuthFrame'

const focusable = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex="0"]'

export default function ProfileAccessModal ({ open, onClose, onComplete, preview = false }) {
  const router = useRouter()
  const dispatch = useDispatch()
  const user = useSelector(state => state.user.userInfo)
  const previewOnly = process.env.NODE_ENV !== 'production' && preview
  const [mode, setMode] = useState(previewOnly ? (router.query.previewStep === 'verify' ? 'verify' : 'details') : user?.token ? (user.isVerified || user.legacyEmail ? 'details' : 'verify') : 'login')
  const [account, setAccount] = useState({ name: '', phone: '', email: '', password: '', gender: '' })
  const [legacy, setLegacy] = useState(false)
  const [code, setCode] = useState('')
  const [values, setValues] = useState(emptyOnboarding)
  const [detailStep, setDetailStep] = useState(0)
  const [loaded, setLoaded] = useState(previewOnly)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const dialog = useRef(null)
  const requestPending = useRef(false)
  const initialLoad = useRef(false)
  const bn = router.locale === 'bn'
  const text = (bangla, english) => bn ? bangla : english
  const headings = [text('প্রোফাইল কার্ডের তথ্য', 'Profile card details'), text('আপনার অবস্থান', 'Your location'), text('শিক্ষাগত তথ্য', 'Education'), text('বিশ্বাস ও মূল্যবোধ', 'Faith and values')]

  const update = (key, value) => setValues(previous => ({ ...previous, [key]: value }))
  const updateAccount = (key, value) => setAccount(previous => ({ ...previous, [key]: value }))
  const switchMode = next => { setMode(next); setError(''); setNotice('') }
  const run = async action => {
    if (previewOnly) { setNotice(text('এটি শুধু প্রিভিউ। কোনো তথ্য সেভ বা এসএমএস পাঠানো হবে না।', 'Preview only. No details are saved and no SMS is sent.')); return }
    if (requestPending.current) return
    requestPending.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try { await action() } catch (failure) {
      const message = failure.response?.data?.error
      const messages = {
        SESSION_EXPIRED: text('সেশন শেষ হয়েছে। আবার লগইন করুন।', 'Your session expired. Please sign in again.'),
        VERIFY_PHONE_FIRST: text('আগে ফোন নম্বর যাচাই করুন।', 'Verify your phone number first.'),
        INVALID_DETAILS: text('নির্বাচিত তথ্যগুলো যাচাই করুন। পেছনের ধাপেও কোনো তথ্য বাকি থাকতে পারে।', 'Check your selections, including the earlier steps.'),
        LOAD_FAILED: text('আপনার তথ্য আনা যায়নি। আবার চেষ্টা করুন।', 'Could not load your details. Please retry.'),
        SAVE_FAILED: text('তথ্য সংরক্ষণ হয়নি। আবার চেষ্টা করুন।', 'Your details were not saved. Please retry.')
      }
      setError(message ? (messages[message] || authMessage(message, bn)) : text('কাজটি সম্পন্ন হয়নি। আবার চেষ্টা করুন।', 'Could not complete this step. Please try again.'))
    } finally { requestPending.current = false; setBusy(false) }
  }

  const loadDetails = async session => {
    setMode('details')
    setLoaded(false)
    const { data } = await axios.get('/api/profile/onboarding', { headers: { Authorization: `Bearer ${session.token}` } })
    let draft
    try { draft = JSON.parse(sessionStorage.getItem(`profile-onboarding:${session.id}`) || 'null') } catch {}
    setValues({ ...emptyOnboarding(), ...data.details, ...draft?.values })
    setDetailStep(Number.isInteger(draft?.step) ? Math.max(0, Math.min(3, draft.step)) : 0)
    setLoaded(true)
  }

  useEffect(() => {
    if (!previewOnly && open && mode === 'details' && user?.token && !initialLoad.current) {
      initialLoad.current = true
      run(() => loadDetails(user))
    }
    // Load once on mount/reopen; subsequent requests are explicit retries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (previewOnly || !loaded || !user?.id || mode !== 'details') return
    try { sessionStorage.setItem(`profile-onboarding:${user.id}`, JSON.stringify({ values, step: detailStep })) } catch {}
  }, [values, detailStep, loaded, user?.id, mode, previewOnly])

  useEffect(() => {
    if (!resendAt) return
    const tick = () => setSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)))
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [resendAt])

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.focus()
    return () => { document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus() }
  }, [open])

  useEffect(() => {
    if (open) { dialog.current?.focus(); dialog.current?.scrollTo(0, 0) }
  }, [mode, detailStep, open])

  const markOnboarding = () => router.replace({ pathname: router.pathname, query: { ...router.query, onboarding: '1' } }, undefined, { shallow: true, scroll: false })
  const headers = session => ({ headers: { Authorization: `Bearer ${session.token}` } })

  const submitAccount = event => {
    event.preventDefault()
    run(async () => {
      if (!(mode === 'login' && legacy) && !normalizePhone(account.phone)) {
        setError(text('সঠিক বাংলাদেশি ফোন নম্বর দিন।', 'Enter a valid Bangladeshi phone number.'))
        return
      }
      const payload = mode === 'register'
        ? { name: account.name.trim(), phone: account.phone, password: account.password, gender: account.gender }
        : { ...(legacy ? { email: account.email } : { phone: account.phone }), password: account.password }
      const { data } = await axios.post(mode === 'register' ? '/api/auth/register' : '/api/auth/login', payload)
      if (data.error) { setError(authMessage(data.error, bn)); return }
      dispatch(login(data))
      setAccount(previous => ({ ...previous, password: '' }))
      if (mode === 'login' && (data.isVerified || data.legacyEmail)) { await onComplete(); return }
      await markOnboarding()
      setMode('verify')
      setCode('')
      if (mode === 'register') {
        if (data.smsSent) { setResendAt(Date.now() + 60000); setNotice(text('ফোনে যাচাইকরণ কোড পাঠানো হয়েছে।', 'A verification code was sent to your phone.')) }
        else setNotice(text('অ্যাকাউন্ট হয়েছে, কিন্তু এসএমএস যায়নি। নিচে আবার কোড পাঠান।', 'Account created, but the SMS was not sent. Use Resend code below.'))
      }
    })
  }

  const verify = event => {
    event.preventDefault()
    if (previewOnly) { setMode('details'); setNotice(''); return }
    run(async () => {
      const { data } = await axios.post('/api/auth/verify', { userId: user.id, code })
      if (data.error) { setError(authMessage(data.error, bn)); return }
      dispatch(login(data))
      setCode('')
      await markOnboarding()
      await loadDetails(data)
    })
  }

  const resend = () => run(async () => {
    const { data } = await axios.put('/api/auth/verify', { phone: user?.phone })
    if (data.error) { setError(authMessage(data.error, bn)); return }
    setResendAt(Date.now() + 60000)
    setNotice(text('নতুন কোড পাঠানো হয়েছে।', 'A new code has been sent.'))
  })

  const save = event => {
    event.preventDefault()
    if (previewOnly) {
      if (detailStep < 3) setDetailStep(step => step + 1)
      else setNotice(text('প্রিভিউ শেষ। কোনো তথ্য সেভ করা হয়নি।', 'Preview complete. No details were saved.'))
      return
    }
    if (detailStep < 3) { setDetailStep(step => step + 1); setError(''); return }
    run(async () => {
      const { data } = await axios.put('/api/profile/onboarding', values, headers(user))
      if (!data.saved) throw new Error('Save failed')
      try { sessionStorage.removeItem(`profile-onboarding:${user.id}`) } catch {}
      await onComplete()
    })
  }

  const select = (key, label, options, required = true, disabled = false, change) => <label className={styles.field} key={key}>
    <span>{label}{required ? ' *' : text(' (ঐচ্ছিক)', ' (optional)')}</span>
    <select value={values[key]} required={required} disabled={disabled || busy} onChange={event => change ? change(event.target.value) : update(key, event.target.value)}>
      <option value=''>{text('নির্বাচন করুন', 'Choose an option')}</option>
      {options.map(option => { const value = Array.isArray(option) ? option[0] : option; return <option key={value} value={value}>{Array.isArray(option) ? option[bn ? 1 : 2] : <Ln item={value} />}</option> })}
    </select>
  </label>

  const trapFocus = event => {
    if (event.key === 'Escape') { event.preventDefault(); if (!busy) onClose(); return }
    if (event.key !== 'Tab') return
    const controls = [...dialog.current.querySelectorAll(focusable)]
    const first = controls[0]; const last = controls[controls.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) { event.preventDefault(); first?.focus() }
  }

  if (!open) return null
  const districts = locationDistricts(values.city)
  const upazillas = districts.find(district => district.district === values.district)?.upazilla || []
  const title = mode === 'details' ? headings[detailStep] : mode === 'verify' ? text('ফোন নম্বর যাচাই করুন', 'Verify your phone') : mode === 'register' ? text('আপনার অ্যাকাউন্ট তৈরি করুন', 'Create your account') : legacy ? text('ইমেইল দিয়ে লগইন করুন', 'Log in with email') : text('ফোন নম্বর দিয়ে লগইন করুন', 'Log in with phone number')

  return <div className={styles.backdrop} onClick={event => { if (event.target === event.currentTarget && !busy) onClose() }}>
    <section ref={dialog} className={styles.dialog} role='dialog' aria-modal='true' aria-labelledby='profile-access-title' aria-describedby='profile-access-description' tabIndex={-1} onKeyDown={trapFocus} aria-busy={busy}>
      <button type='button' className={styles.close} disabled={busy} onClick={onClose} aria-label={text('মডাল বন্ধ করুন', 'Close dialog')}>×</button>
      {previewOnly && <div className={styles.previewTools}>
        <p>{text('শুধু নকশার প্রিভিউ — অ্যাকাউন্ট, এসএমএস বা তথ্য সেভ হবে না।', 'Design preview only — no account, SMS or saved details.')}</p>
        <button type='button' aria-pressed={mode === 'verify'} onClick={() => { setMode('verify'); setNotice('') }}>{text('ফোন যাচাই', 'Phone verification')}</button>
        <button type='button' aria-pressed={mode === 'details'} onClick={() => { setMode('details'); setNotice('') }}>{text('প্রোফাইলের ধাপ', 'Profile steps')}</button>
      </div>}
      <AuthFrame mode={mode === 'login' ? 'login' : 'register'} locale={router.locale} modal titleId='profile-access-title' showTabs={mode === 'login' || mode === 'register'} onModeChange={next => { if (!busy) switchMode(next) }}>
        <div className={authStyles.heading}>
          <span className={authStyles.kicker}>{mode === 'login' ? text('আবার স্বাগতম', 'WELCOME BACK') : mode === 'register' ? text('আজই শুরু করুন', 'GET STARTED') : mode === 'verify' ? text('আর একটি ধাপ', 'ONE MORE STEP') : text('আপনার বায়োডাটা', 'YOUR BIODATA')}</span>
          <h2 id='profile-access-title'>{title}</h2>
          <p id='profile-access-description'>{mode === 'details' ? text('কয়েকটি সহজ নির্বাচনেই বায়োডাটা শুরু করুন। এগুলো পরে আবার লিখতে হবে না।', 'Start your biodata with a few quick selections. These answers are saved to your profile.') : mode === 'verify' ? text('ফোনে পাঠানো ৬ সংখ্যার কোডটি দিন। এরপর এখানেই প্রয়োজনীয় তথ্য নেওয়া হবে।', 'Enter the six-digit code sent to your phone, then add your essential details here.') : mode === 'login' ? text('আপনার যাত্রা যেখানে থেমেছিল, সেখান থেকেই শুরু করুন।', 'Pick up where your journey left off.') : text('কয়েকটি তথ্য দিয়ে আপনার যাত্রা শুরু করুন।', 'A few details are all it takes to begin.')}</p>
        </div>
      {error && <p className={styles.error} role='alert'>{error}</p>}
      {notice && <p className={styles.notice} role='status'>{notice}</p>}
      {(mode === 'login' || mode === 'register') && <form onSubmit={submitAccount} className={styles.form}>
        {mode === 'register' && <label className={styles.field}><span>{text('আপনার নাম', 'Your name')}</span><input value={account.name} onChange={event => updateAccount('name', event.target.value)} autoComplete='name' required maxLength={120} disabled={busy} /></label>}
        {mode === 'login' && legacy
          ? <label className={styles.field}><span>{text('আগের অ্যাকাউন্টের ইমেইল', 'Existing account email')}</span><input type='email' value={account.email} onChange={event => updateAccount('email', event.target.value)} autoComplete='email' required disabled={busy} /></label>
          : <label className={styles.field}><span>{text('ফোন নম্বর', 'Phone number')}</span><input type='tel' inputMode='tel' autoComplete='tel' placeholder='01XXXXXXXXX' value={account.phone} onChange={event => updateAccount('phone', event.target.value)} required disabled={busy} /></label>}
        <label className={styles.field}><span>{text('পাসওয়ার্ড', 'Password')}</span><input type='password' autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={account.password} onChange={event => updateAccount('password', event.target.value)} required disabled={busy} /></label>
        {mode === 'register' && <fieldset className={styles.choices}><legend>{text('আপনি', 'You are')}</legend>{['Male', 'Female'].map(gender => <label key={gender}><input type='radio' name='modal-gender' value={gender} checked={account.gender === gender} onChange={() => updateAccount('gender', gender)} required disabled={busy} /><Ln item={gender} /></label>)}</fieldset>}
        <button className={styles.primary} disabled={busy}>{busy ? text('অপেক্ষা করুন…', 'Please wait…') : mode === 'register' ? text('অ্যাকাউন্ট তৈরি করুন', 'Create account') : text('লগইন করুন', 'Sign in')}</button>
        {mode === 'login' && <div className={styles.links}><button type='button' disabled={busy} onClick={() => setLegacy(value => !value)}>{legacy ? text('ফোন নম্বর ব্যবহার করুন', 'Use phone number') : text('আগের ইমেইল অ্যাকাউন্ট?', 'Existing email account?')}</button><Link href={legacy ? '/reset?legacy=1' : '/reset'}>{text('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot password?')}</Link></div>}
      </form>}
      {mode === 'verify' && <form className={styles.form} onSubmit={verify} noValidate={previewOnly}>
        <label className={styles.field}><span>{text('যাচাইকরণ কোড', 'Verification code')}</span><input type='text' inputMode='numeric' autoComplete='one-time-code' pattern='[0-9]{6}' maxLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ''))} required disabled={busy} /></label>
        <button className={styles.primary} disabled={busy}>{busy ? text('যাচাই হচ্ছে…', 'Verifying…') : text('যাচাই করে এগিয়ে যান', 'Verify and continue')}</button>
        <button className={styles.secondary} type='button' disabled={previewOnly || busy || seconds > 0} onClick={resend}>{seconds > 0 ? text(`${seconds} সেকেন্ড পর আবার পাঠান`, `Resend in ${seconds}s`) : text('আবার কোড পাঠান', 'Resend code')}</button>
      </form>}
      {mode === 'details' && <>
        <ol className={styles.progress} aria-label={text('তথ্য পূরণের ধাপ', 'Profile steps')}>{headings.map((heading, index) => <li key={heading} aria-current={index === detailStep ? 'step' : undefined} data-complete={index < detailStep}>{previewOnly ? <button type='button' onClick={() => { setDetailStep(index); setNotice('') }}><span>{index + 1}</span>{heading}</button> : <><span>{index + 1}</span>{heading}</>}</li>)}</ol>
        {!loaded ? <div className={styles.form}><p role='status'>{busy ? text('আপনার তথ্য আনা হচ্ছে…', 'Loading your details…') : text('তথ্য লোড করতে আবার চেষ্টা করুন।', 'Retry loading your details.')}</p><button className={styles.secondary} disabled={busy} type='button' onClick={() => run(() => loadDetails(user))}>{text('আবার চেষ্টা করুন', 'Try again')}</button></div> : <form className={styles.form} onSubmit={save} noValidate={previewOnly}>
          {detailStep === 0 && <div className={styles.grid}>
            <label className={styles.field}><span>{text('জন্মতারিখ *', 'Date of birth *')}</span><input type='date' value={values.bornAt} min='1900-01-01' max={new Date().toISOString().slice(0, 10)} required disabled={busy} onChange={event => update('bornAt', event.target.value)} /></label>
            {select('maritalStatus', text('বৈবাহিক অবস্থা', 'Marital status'), maritalStatuses)}
            {select('heightFeet', text('উচ্চতা — ফুট', 'Height — feet'), ['3', '4', '5', '6', '7', '8'])}
            {select('heightInches', text('উচ্চতা — ইঞ্চি', 'Height — inches'), Array.from({ length: 12 }, (_, index) => String(index)))}
            {select('skinColor', text('গায়ের রং', 'Complexion'), skinColors)}
            {select('professionCategory', text('কাজের ধরন', 'Type of work'), professionCategories.map(record => [record.value, record.bn, record.en]))}
          </div>}
          {detailStep === 1 && <>
            {select('city', text('বিভাগ', 'Division'), divisions.data.map(record => [record.division, record.divisionbn, record.division]), true, false, city => setValues(previous => ({ ...previous, city, district: '', upazilla: '' })))}
            {select('district', text('জেলা', 'District'), districts.map(record => record.district), true, !values.city, district => setValues(previous => ({ ...previous, district, upazilla: '' })))}
            {select('upazilla', text('উপজেলা', 'Upazila'), upazillas, true, !values.district)}
          </>}
          {detailStep === 2 && <>
            {select('educationType', text('শিক্ষামাধ্যম', 'Education pathway'), selectableEducationTypes, true, false, educationType => setValues(previous => ({ ...previous, educationType, level: '' })))}
            {select('level', text('সর্বশেষ শিক্ষাগত স্তর', 'Most recent education level'), getEducationLevels(values.educationType), true, !values.educationType)}
            {select('studyStatus', text('পড়াশোনার অবস্থা', 'Study status'), [['in_progress', 'অধ্যয়নরত', 'In progress'], ['completed', 'সম্পন্ন', 'Completed']])}
          </>}
          {detailStep === 3 && beliefQuestions.map(question => <fieldset className={styles.choices} key={question.key}><legend>{question[bn ? 'bn' : 'en']} *</legend>{question.choices.map(choice => <label key={choice[0]}><input type='radio' name={question.key} value={choice[0]} checked={choice.includes(values[question.key])} onChange={() => update(question.key, choice[0])} required disabled={busy} />{choice[bn ? 0 : 1]}</label>)}</fieldset>)}
          {detailStep === 3 && select('blood', text('রক্তের গ্রুপ (জানা থাকলে)', 'Blood group (if known)'), bloodGroups, false)}
          <div className={styles.actions}>{detailStep > 0 && <button className={styles.secondary} type='button' disabled={busy} onClick={() => { setDetailStep(step => step - 1); setError('') }}>{text('পেছনে', 'Back')}</button>}<button className={styles.primary} disabled={busy}>{busy ? text('সংরক্ষণ হচ্ছে…', 'Saving…') : detailStep === 3 ? text('সংরক্ষণ করে প্রোফাইল দেখুন', 'Save and browse profiles') : text('পরের ধাপ', 'Continue')}</button></div>
        </form>}
      </>}
      </AuthFrame>
    </section>
  </div>
}

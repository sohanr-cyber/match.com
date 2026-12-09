import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import Head from 'next/head'
import axios from 'axios'
import styles from '@/styles/Connections.module.css'
import dashboard from '@/styles/Dashboard.module.css'
import { CONNECTION_PRICE_BDT } from '@/utility/connections'

export default function AdminConnections () {
  const user = useSelector(state => state.user.userInfo)
  const { locale } = useRouter()
  const bn = locale === 'bn'
  const [profileId, setProfileId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [reference, setReference] = useState('')
  const [verified, setVerified] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const count = Number(quantity)
  const valid = verified && Number.isInteger(count) && count >= 1 && count <= 100 && profileId.trim() && reference.trim().length >= 4
  const save = async event => {
    event.preventDefault()
    if (busy || !valid) return
    setBusy(true)
    setMessage('')
    try {
      const { data } = await axios.post('/api/admin/connections', { profileId, quantity: count, reference, paymentVerified: verified }, { headers: { Authorization: 'Bearer ' + user.token } })
      setMessage(bn ? `কানেকশন যোগ হয়েছে। বর্তমান ব্যালেন্স: ${data.balance}` : `Connections added. Balance: ${data.balance}`)
      setVerified(false)
    } catch (error) { setMessage(error.response?.data?.error || (bn ? 'কানেকশন যোগ করা যায়নি।' : 'Could not add connections.')) }
    finally { setBusy(false) }
  }
  return <main className={dashboard.page}><Head><title>Connection payments | Admin</title><meta name='robots' content='noindex, nofollow' /></Head><div className={dashboard.inner}>
    <h1>{bn ? 'কানেকশন পেমেন্ট যাচাই' : 'Verify connection payments'}</h1>
    {user?.role === 'admin' ? <form className={dashboard.panel} onSubmit={save}>
      <p className={styles.help}>{bn ? 'পেমেন্ট নিজে যাচাই করে সঠিক প্রোফাইলে কানেকশন যোগ করুন। একই পেমেন্ট রেফারেন্স দ্বিতীয়বার ব্যবহার করা যাবে না।' : 'Verify payment before adding credits to the correct profile. Payment references can only be credited once.'}</p>
      <label className={styles.field}>{bn ? 'প্রোফাইল আইডি' : 'Profile ID'}<input value={profileId} onChange={e => setProfileId(e.target.value)} required /></label>
      <label className={styles.field}>{bn ? 'কানেকশন সংখ্যা' : 'Connections'}<input type='number' min='1' max='100' step='1' value={quantity} onChange={e => setQuantity(e.target.value)} required /></label>
      <label className={styles.field}>{bn ? 'পেমেন্টের ট্রানজ্যাকশন আইডি' : 'Payment transaction reference'}<input value={reference} minLength={4} maxLength={100} onChange={e => setReference(e.target.value)} required /></label>
      <p>{bn ? 'প্রত্যাশিত পেমেন্ট' : 'Expected payment'}: ৳{Number.isInteger(count) && count > 0 ? count * CONNECTION_PRICE_BDT : 0}</p>
      <label><input type='checkbox' checked={verified} onChange={e => setVerified(e.target.checked)} /> {bn ? 'আমি প্রাপ্ত পেমেন্ট ও প্রোফাইল আইডি যাচাই করেছি' : 'I verified the received payment and profile ID'}</label>
      <p><button className={styles.buy} disabled={busy || !valid} type='submit'>{bn ? 'কানেকশন যোগ করুন' : 'Add connections'}</button></p>
      {message && <p role='status'>{message}</p>}
    </form> : <p>{bn ? 'শুধু অ্যাডমিনের জন্য।' : 'Admin access required.'}</p>}
  </div></main>
}

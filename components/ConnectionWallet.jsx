import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import axios from 'axios'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import { CONNECTION_PRICE_BDT, CONNECTION_WHATSAPP } from '@/utility/connections'
import styles from '@/styles/Connections.module.css'

export default function ConnectionWallet ({ onBalance }) {
  const user = useSelector(state => state.user.userInfo)
  const { locale } = useRouter()
  const bn = locale === 'bn'
  const [balance, setBalance] = useState(null)
  const [profileId, setProfileId] = useState('')
  const [error, setError] = useState(false)
  const [open, setOpen] = useState(false)
  const [quantity, setQuantity] = useState('3')
  useEffect(() => {
    let alive = true
    setBalance(null)
    setError(false)
    if (!user?.token) return
    axios.get('/api/connections', { headers: { Authorization: 'Bearer ' + user.token } })
      .then(({ data }) => { if (alive) { setBalance(data.balance); setProfileId(data.profileId) } })
      .catch(() => { if (alive) setError(true) })
    return () => { alive = false }
  }, [user?.token])
  useEffect(() => { onBalance?.(balance) }, [balance, onBalance])
  if (!user?.token) return null
  const count = Number(quantity)
  const valid = quantity.trim() !== '' && Number.isInteger(count) && count >= 1 && count <= 100
  const message = `I want to buy ${count} connections for BDT ${count * CONNECTION_PRICE_BDT}. My profile ID is ${profileId}. Please share the payment instructions.`
  const href = valid && profileId ? `https://wa.me/${CONNECTION_WHATSAPP}?text=${encodeURIComponent(message)}` : null
  return <section className={styles.wallet} aria-label={bn ? 'আপনার কানেকশন' : 'Your connections'}>
    <div><span className={styles.label}>{bn ? 'অবশিষ্ট কানেকশন' : 'Connections remaining'}</span><strong aria-live='polite'>{error ? (bn ? 'লোড হয়নি' : 'Unavailable') : balance === null ? '…' : balance}</strong><small>{bn ? '১টি প্রস্তাব = ১টি কানেকশন' : '1 proposal = 1 connection'}</small></div>
    <button type='button' className={styles.buy} onClick={() => setOpen(true)}>{bn ? 'কানেকশন কিনুন' : 'Buy connections'}</button>
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='xs' aria-labelledby='buy-connections-title'>
      <DialogTitle id='buy-connections-title'>{bn ? 'কানেকশন কিনুন' : 'Buy connections'}</DialogTitle>
      <DialogContent>
        <p className={styles.help}>{bn ? `প্রতি কানেকশন ৳${CONNECTION_PRICE_BDT}। নতুন অ্যাকাউন্টে ৩টি ফ্রি কানেকশন।` : `BDT ${CONNECTION_PRICE_BDT} per connection. New accounts receive 3 free connections.`}</p>
        <label className={styles.field}>{bn ? 'কতটি কানেকশন কিনবেন?' : 'How many connections?'}<input type='number' min='1' max='100' step='1' inputMode='numeric' value={quantity} onChange={event => setQuantity(event.target.value)} /></label>
        <p className={styles.total}>{bn ? 'মোট মূল্য' : 'Total'}: {valid ? `৳${count * CONNECTION_PRICE_BDT}` : '—'}</p>
        {!valid && <p className={styles.error}>{bn ? '১ থেকে ১০০-এর মধ্যে পূর্ণ সংখ্যা দিন।' : 'Enter a whole number between 1 and 100.'}</p>}
        <p className={styles.help}>{bn ? 'WhatsApp-এ প্রস্তুত বার্তাটি পাঠিয়ে পেমেন্টের নির্দেশনা নিন। পেমেন্ট যাচাইয়ের পর অ্যাডমিন কানেকশন যোগ করবেন। শুধু বার্তা খুললে কানেকশন যোগ হবে না।' : 'Send the prepared WhatsApp message for payment instructions. An admin adds connections after verifying payment; opening WhatsApp does not add credits.'}</p>
        <div className={styles.actions}><button type='button' onClick={() => setOpen(false)}>{bn ? 'বাতিল' : 'Cancel'}</button>{href ? <a className={styles.buy} href={href} target='_blank' rel='noopener noreferrer'>{bn ? 'WhatsApp-এ অনুরোধ করুন' : 'Request on WhatsApp'}</a> : <button type='button' disabled>{bn ? 'WhatsApp-এ অনুরোধ করুন' : 'Request on WhatsApp'}</button>}</div>
      </DialogContent>
    </Dialog>
  </section>
}

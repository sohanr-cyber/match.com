import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import styles from '@/styles/Plans.module.css'
import ConnectionWallet from '@/components/ConnectionWallet'

const Plans = () => {
  const router = useRouter()
  const bn = router.locale === 'bn'
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <span className={styles.kicker}>{bn ? 'সহজভাবে শুরু করুন' : 'SIMPLE BY DESIGN'}</span>
        <h1>{bn ? 'অর্থপূর্ণ সম্পর্কের যাত্রা সবার জন্য।' : 'A meaningful beginning, open to everyone.'}</h1>
        <p className={styles.lead}>{bn ? 'নতুন অ্যাকাউন্টে ৩টি ফ্রি কানেকশন। একটি প্রস্তাব পাঠাতে ১টি কানেকশন লাগে; অতিরিক্ত প্রতি কানেকশন ২০ টাকা।' : 'New accounts receive 3 free connections. Each proposal uses 1 connection; additional connections cost BDT 20 each.'}</p>
        <ConnectionWallet />
        <div className={styles.card}>
          <div className={styles.cardTop}><span>{bn ? 'বর্তমান পরিকল্পনা' : 'CURRENT PLAN'}</span><strong>{bn ? 'বিনামূল্যে' : 'Free'}</strong></div>
          <div className={styles.price}>৳0 <small>{bn ? '/ এখন' : '/ now'}</small></div>
          <p>{bn ? 'বিশ্বাস, মূল্যবোধ এবং সম্মানকে সামনে রেখে পরিচিত হন।' : 'Meet with intention, guided by shared values and respect.'}</p>
          <ul>
            <li>{bn ? 'প্রোফাইল তৈরি ও সম্পাদনা' : 'Create and refine your profile'}</li>
            <li>{bn ? 'পছন্দের সদস্য খুঁজুন' : 'Search and explore members'}</li>
            <li>{bn ? '৩টি ফ্রি কানেকশন দিয়ে প্রস্তাব পাঠান' : 'Send proposals with 3 free connections'}</li>
            <li>{bn ? 'মোবাইলে গুরুত্বপূর্ণ বিজ্ঞপ্তি পান' : 'SMS alerts for verified phone accounts'}</li>
          </ul>
          <Link href='/register' className={styles.button}>{bn ? 'শুরু করুন' : 'Get started'} <span>→</span></Link>
        </div>
        <p className={styles.note}>{bn ? 'প্রোফাইল দেখা ও প্রাপ্ত প্রস্তাব গ্রহণে কানেকশন লাগে না। কানেকশন কেনার অনুরোধ WhatsApp-এ করুন।' : 'Browsing and accepting received proposals do not use credits. Request additional connections via WhatsApp.'}</p>
      </div>
    </main>
  )
}

export default Plans

import Header from '@/components/Header'
import Steps from '@/components/Steps'
import Recent from '@/components/Recent'
import RegisterBanner from '@/components/RegisterBanner'
import db from '@/database/connection'
import User from '@/database/model/User'
import { divisions } from '@/utility/divisions'
import { listingRequiresLogin, viewerFromRequest } from '@/utility/profile-access'
import Link from 'next/link'
import { useRouter } from 'next/router'

export default function Home ({ data, recent, recentLocked }) {
  const bn = useRouter().locale === 'bn'
  return (
    <>
      <Header data={data} />
      <Steps />
      <RegisterBanner />
      {recentLocked ? <section style={{ textAlign: 'center', padding: '32px 16px' }}><h2>{bn ? 'প্রোফাইল দেখতে লগইন করুন' : 'Sign in to browse profiles'}</h2><p><Link href='/login?next=%2Fprofile%2F'>{bn ? 'লগইন করুন' : 'Sign in'}</Link> · <Link href='/register'>{bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create an account'}</Link></p></section> : <Recent recent={recent} />}
      {/* <Search /> */}
    </>
  )
}

const fetchData = async () => divisions

const recentUsers = async () => {
  try {
    await db.connect()
    const users = await User.find({ active: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('profileId gender bornAt height skinColor city profession professionCategory isVerified isDemo saverIds')
      .lean()
    return JSON.parse(JSON.stringify(users))
  } catch (error) {
    console.error('Could not load recent profiles:', error.message)
    return []
  }
}

export async function getServerSideProps({ req, res }) {
  try {
    const data = await fetchData();
    const recentLocked = listingRequiresLogin() && !viewerFromRequest(req)
    const recent = recentLocked ? [] : await recentUsers();
    res.setHeader('Cache-Control', 'private, no-store')
    return {
      props: {
        data,
        recent,
        recentLocked
      }
    };
  } catch (error) {
    console.log(error);
    return {
      props: {
        data: [],
        recent: []
      }
    };
  }
}

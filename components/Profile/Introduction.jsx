import { professionCategoryLabel } from '@/utility/professions'
import React, { useEffect, useState } from 'react'
import styles from '../../styles/Profile/Introuduction.module.css'
import Image from 'next/image'
import { calculateAge, heightToFeet } from '@/utils'
import { useRouter } from 'next/router'
import { useDispatch, useSelector } from 'react-redux'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import FavoriteIcon from '@mui/icons-material/Favorite'
import axios from 'axios'
import { finishLoading, startLoading } from '@/redux/stateSlice'
import { getText } from '@/Translation/profile'
import Ln from '../utils/Ln'
import EditNoteIcon from '@mui/icons-material/EditNote'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import WcRoundedIcon from '@mui/icons-material/WcRounded'
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined'
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded'
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import { showSnackBar } from '@/redux/notistackSlice'
import ConnectionWallet from '@/components/ConnectionWallet'
const Introduction = ({ data: profile, ln }) => {
  const router = useRouter()
  const userInfo = useSelector(state => state.user.userInfo)
  const [isClient, setIsClient] = useState(false)
  const dispatch = useDispatch()
  const locationParts = [profile?.upazilla, profile?.district, profile?.city]
    .filter(value => value && value !== 'Not Selected')
  const [saverIds, setSaverIds] = useState(profile?.saverIds)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    setSaverIds(profile?.saverIds)
  }, [router.query.id, profile?.saverIds])

  const saveProfile = async () => {
    try {
      if (!userInfo) {
        router.push('/login')
        return
      }
      dispatch(startLoading())
      const { data } = await axios.put(
        '/api/user',
        {
          savedId: router.query.id
        },
        {
          headers: {
            Authorization: 'Bearer ' + userInfo.token
          }
        }
      )
      setSaverIds(data.staredUser.saverIds)

      dispatch(finishLoading())
    } catch (error) {
      dispatch(finishLoading())
      console.log(error)
    }
  }

  const verify = async () => {
    try {
      dispatch(startLoading())
      const { data } = await axios.put(
        '/api/auth/verify',
        {
          email: profile.email
        },
        {
          headers: {
            Authorization: 'Bearer ' + userInfo.token
          }
        }
      )
      dispatch(
        showSnackBar({
          message: 'Verification Code Sent To Your Mail '
        })
      )

      if (data && !data.error) {
        router.push('/verify')
      }
      dispatch(finishLoading())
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
    }
  }
  return (
    <div className={styles.wrapper}>
      {isClient && String(profile._id) === String(userInfo?.id) && <ConnectionWallet />}
      {isClient && profile._id == userInfo?.id && !profile.isVerified && (
        <p className={styles.error} style={{ color: 'var(--status-error)' }}>
          You are not verified yet . To verify{' '}
          <span
            style={{ color: 'var(--text-primary)', cursor: 'pointer' }}
            onClick={() => verify()}
          >
            Click Here{' '}
          </span>
        </p>
      )}

      <div className={styles.flex}>
        <div className={styles.left}>
          <Image
            src={
              profile.gender == 'Male'
                ? '/images/man.png'
                : '/images/female3.png'
            }
            alt=''
            width={300}
            height={300}
          />
        </div>
        <div className={styles.right}>
          <div className={styles.top}>
            <div className={styles.meta}>
              <div className={styles.id}><span className={styles.idLabel}>{ln === 'bn' ? 'প্রোফাইল আইডি' : 'PROFILE ID'}</span><strong>{profile?.profileId || profile?._id}</strong></div>
              {profile?.isVerified && (
                <span className={styles.verified}>
                  <VerifiedRoundedIcon /> {ln === 'bn' ? 'যাচাইকৃত' : 'Verified'}
                </span>
              )}
            </div>
            {isClient && (
              <div className={styles.action}>
                {!(
                  router.query.id == userInfo?.profileId ||
                  router.query.id == userInfo?.id
                ) && (
                  <button type='button' className={styles.icon} onClick={() => saveProfile()} aria-label={ln === 'bn' ? 'প্রোফাইল সংরক্ষণ করুন' : 'Save profile'}>
                    {saverIds?.find(i => i == userInfo?.id) ? (
                      <FavoriteIcon style={{ color: 'var(--status-error)' }} />
                    ) : (
                      <FavoriteBorderIcon style={{ color: 'var(--status-error)' }} />
                    )}
                  </button>
                )}
                {((isClient && userInfo?.profileId == router.query.id) ||
                  userInfo?.id == router.query.id || userInfo?.role === 'admin') && (
                  <button type='button' className={styles.icon} aria-label={ln === 'bn' ? 'প্রোফাইল সম্পাদনা করুন' : 'Edit profile'} onClick={() => router.push(`/profile/update/${profile.profileId}?update=basic`)}>
                    <EditNoteIcon
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </button>
                )}
              </div>
            )}
          </div>
          <div className={styles.summaryGrid}>
          <div className={styles.flex}>
            <div className={styles.key}><PersonOutlineRoundedIcon aria-hidden='true' />{getText('name', ln)}</div>
            <div className={styles.value}>{profile?.name || '_____'}</div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><WcRoundedIcon aria-hidden='true' />{getText('gender', ln)}</div>
            <div className={styles.value}>
              {' '}
              <Ln item={profile?.gender || '_____'} />{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><CakeOutlinedIcon aria-hidden='true' />{getText('age', ln)}</div>
            <div className={styles.value}>
              {profile?.bornAt ? calculateAge(profile?.bornAt, ln) : '_____'}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><StraightenRoundedIcon aria-hidden='true' />{getText('height', ln)}</div>
            <div className={styles.value}>
              {profile?.height ? heightToFeet(profile.height, ln) : '_____'}{' '}
            </div>
          </div>
          <div className={styles.flex}>
            <div className={styles.key}><PaletteOutlinedIcon aria-hidden='true' />{getText('color', ln)}</div>
            <div className={styles.value}>
              <Ln item={profile?.skinColor || '_____'} />{' '}
            </div>
          </div>
          {/* <div className={styles.flex}>
            <div className={styles.key}>{getText('body', ln)}</div>
            <div className={styles.value}>
              <Ln item={profile?.body || '_____'} />{' '}
            </div>
          </div> */}
          <div className={styles.flex}>
            <div className={styles.key}><SchoolOutlinedIcon aria-hidden='true' />{getText('educationType', ln)}</div>
            <div className={styles.value}>
              <Ln item={profile?.educationType || '_____'} />
            </div>
          </div>
          <div className={`${styles.flex} ${styles.professionRow}`}>
            <div className={styles.key}><WorkOutlineRoundedIcon aria-hidden='true' />{getText('ocupation', ln)}</div>
            <div className={styles.value}>
              {professionCategoryLabel(profile?.professionCategory, ln)}{profile?.professionCategory && profile?.profession ? ' · ' : ''}<Ln item={profile?.profession || (profile?.professionCategory ? '' : '_____')} />
            </div>
          </div>
          <div className={`${styles.flex} ${styles.locationRow}`}>
            <div className={styles.key}>{getText('location', ln)}</div>
            <div className={`${styles.value} ${styles.locationValue}`}>
              <PlaceOutlinedIcon aria-hidden='true' fontSize='small' />
              <span>{locationParts.length ? locationParts.map((value, index) => <React.Fragment key={`${value}-${index}`}><Ln item={value} />{index < locationParts.length - 1 ? ', ' : ''}</React.Fragment>) : (ln === 'bn' ? 'অবস্থান দেওয়া হয়নি' : 'Location not provided')}</span>
            </div>
          </div>
          {/* <div className={styles.flex}>
            <div className={styles.key}>{getText('piety', ln)}</div>
            <div className={styles.value}>
              <Ln item={profile?.piety || '_____'} />
            </div>
          </div> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Introduction

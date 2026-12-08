import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import axios from 'axios'
import Image from 'next/image'
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined'
import styles from '@/styles/Profile/ProfilePhotos.module.css'

export default function ProfilePhotos ({ profile, own, ln }) {
  const userInfo = useSelector(state => state.user.userInfo)
  const [photos, setPhotos] = useState([])
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const input = useRef(null)
  const bn = ln === 'bn'
  const text = (bangla, english) => bn ? bangla : english
  const url = '/api/profile-photos/' + encodeURIComponent(profile.profileId)
  const headers = userInfo?.token ? { Authorization: 'Bearer ' + userInfo.token } : {}

  useEffect(() => {
    let alive = true
    setVisible(false)
    setPhotos([])
    if (!userInfo?.token) return () => { alive = false }
    axios.get(url, { headers: { Authorization: 'Bearer ' + userInfo.token } })
      .then(({ data }) => { if (alive) { setPhotos(data.photos); setVisible(true) } })
      .catch(() => { if (alive) { setVisible(false); if (own) setMessage(bn ? 'ছবিগুলো লোড করা যায়নি। পেজটি আবার খুলুন।' : 'Could not load photos. Reload the page.') } })
    return () => { alive = false }
  }, [url, userInfo?.token, own, bn])

  const upload = async event => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length || !visible) return
    if (files.length + photos.length > 10) {
      setMessage(text('সর্বোচ্চ ১০টি ছবি রাখা যাবে।', 'You can keep up to 10 photos.'))
      return
    }
    setBusy(true)
    setMessage('')
    try {
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
          throw new Error('invalid')
        }
        const image = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
        const { data } = await axios.post(url, { image }, { headers })
        setPhotos(data.photos)
      }
      setMessage(text('ছবি যোগ হয়েছে।', 'Photos added.'))
    } catch {
      setMessage(text('ছবি যোগ করা যায়নি। JPEG, PNG বা WebP ফাইল এবং সর্বোচ্চ ১ MB ব্যবহার করুন।', 'Could not add photo. Use JPEG, PNG or WebP up to 1 MB.'))
      try { const { data } = await axios.get(url, { headers }); setPhotos(data.photos) } catch {}
    } finally { setBusy(false) }
  }

  const remove = async photo => {
    if (!window.confirm(text('এই ছবিটি সরাতে চান?', 'Remove this photo?'))) return
    setBusy(true)
    try {
      const { data } = await axios.delete(url, { headers, params: { photo: photo.id } })
      setPhotos(data.photos)
      setMessage(text('ছবি সরানো হয়েছে।', 'Photo removed.'))
    } catch { setMessage(text('ছবি সরানো যায়নি।', 'Could not remove photo.')) }
    finally { setBusy(false) }
  }

  if (!visible && !own) return null
  return <section className={styles.panel}>
    <div className={styles.header}>
      <div className={styles.title}><span className={styles.icon}><PhotoLibraryOutlinedIcon /></span><div><h2>{text('প্রোফাইলের ছবি', 'Profile photos')}</h2><p>{text('শুধু গ্রহণ করা প্রস্তাবের সদস্যরা দেখতে পারবেন', 'Visible to accepted matches only')}</p></div></div>
      {own && <button type='button' disabled={!visible || busy || photos.length >= 10} onClick={() => input.current?.click()}>
        {text('ছবি যোগ করুন', 'Add photos')} ({photos.length}/10)
      </button>}
    </div>
    {own && <input ref={input} type='file' accept='image/jpeg,image/png,image/webp' multiple hidden onChange={upload} />}
    {message && <p className={styles.message} role='status'>{message}</p>}
    {photos.length > 0 ? <div className={styles.gallery}>
      {photos.map((photo, index) => <figure key={photo.id}>
        <Image src={url + '?photo=' + encodeURIComponent(photo.id)} alt={text('প্রোফাইলের ছবি', 'Profile photo') + ' ' + (index + 1)} width={800} height={800} unoptimized />
        {own && <button type='button' disabled={busy} onClick={() => remove(photo)}>{text('ছবি সরান', 'Remove photo')}</button>}
      </figure>)}
    </div> : <p className={styles.empty}>{text(own ? 'এখনও কোনো ছবি যোগ করা হয়নি। প্রতি ছবি সর্বোচ্চ ১ MB।' : 'এখনও কোনো ছবি যোগ করা হয়নি।', own ? 'No photos yet. Each photo can be up to 1 MB.' : 'No photos yet.')}</p>}
  </section>
}

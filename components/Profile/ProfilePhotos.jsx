import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import axios from 'axios'
import Image from 'next/image'
import Link from 'next/link'
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import styles from '@/styles/Profile/ProfilePhotos.module.css'
import { PUBLIC_PROFILE_PHOTOS_ENABLED } from '@/utility/photo-privacy'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const UPLOAD_TARGET_SIZE = 3 * 1024 * 1024

async function prepareImage (file) {
  if (file.size <= UPLOAD_TARGET_SIZE) return file
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    let scale = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height))
    for (let attempt = 0; attempt < 6; attempt++) {
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('compression')
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.88 - attempt * 0.08))
      if (blob?.type === 'image/webp' && blob.size <= UPLOAD_TARGET_SIZE) return blob
      scale *= 0.8
    }
    throw new Error('compression')
  } finally {
    bitmap.close()
  }
}

export default function ProfilePhotos ({ profile, own, ln }) {
  const userInfo = useSelector(state => state.user.userInfo)
  const [photos, setPhotos] = useState([])
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [messageIsError, setMessageIsError] = useState(false)
  const [uploading, setUploading] = useState(null)
  const [photoToRemove, setPhotoToRemove] = useState(null)
  const [viewIndex, setViewIndex] = useState(null)
  const [open, setOpen] = useState(false)
  const [visibility, setVisibility] = useState('accepted')
  const [draftVisibility, setDraftVisibility] = useState('accepted')
  const [confirmPublic, setConfirmPublic] = useState(false)
  const [photoSources, setPhotoSources] = useState({})
  const [retry, setRetry] = useState(0)
  const [sessionExpired, setSessionExpired] = useState(false)
  const input = useRef(null)
  const bn = ln === 'bn'
  const text = (bangla, english) => bn ? bangla : english
  const url = '/api/profile-photos/' + encodeURIComponent(profile.profileId)
  const headers = userInfo?.token ? { Authorization: 'Bearer ' + userInfo.token } : {}

  useEffect(() => {
    let alive = true
    setVisible(false)
    setPhotos([])
    setSessionExpired(false)
    axios.get(url, { headers: userInfo?.token ? { Authorization: 'Bearer ' + userInfo.token } : {} })
      .then(({ data }) => { if (alive) { setPhotos(data.photos); setVisibility(data.visibility || 'accepted'); setDraftVisibility(data.visibility || 'accepted'); setVisible(true) } })
      .catch(error => { if (alive) {
        setVisible(false)
        setSessionExpired(error.response?.status === 401)
        if (own) {
          setMessageIsError(true)
          setMessage(error.response?.status === 401
            ? (bn ? 'সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।' : 'Your session has expired. Please sign in again.')
            : (bn ? 'ছবিগুলো লোড করা যায়নি। আবার চেষ্টা করুন।' : 'Could not load photos. Please retry.'))
        }
      } })
    return () => { alive = false }
  }, [url, userInfo?.token, own, bn, retry])

  useEffect(() => {
    const controller = new AbortController()
    const objectUrls = []
    let active = true
    let next = 0
    setPhotoSources({})
    if (!visible || !open || !photos.length) return () => controller.abort()
    const load = async () => {
      while (active && next < photos.length) {
        const photo = photos[next++]
        try {
          const response = await axios.get(url, {
            headers: userInfo?.token ? { Authorization: 'Bearer ' + userInfo.token } : {},
            params: { photo: photo.id },
            responseType: 'blob',
            timeout: 30000,
            signal: controller.signal
          })
          if (!active) return
          const source = URL.createObjectURL(response.data)
          objectUrls.push(source)
          setPhotoSources(previous => ({ ...previous, [photo.id]: source }))
        } catch (error) {
          if (active && !controller.signal.aborted) {
            setPhotoSources(previous => ({ ...previous, [photo.id]: null }))
            setMessageIsError(true)
            setSessionExpired(error.response?.status === 401)
            setMessage(error.response?.status === 503
              ? (bn ? 'ছবির সেবা সাময়িকভাবে চালু নেই। কিছুক্ষণ পর আবার চেষ্টা করুন।' : 'Photo storage is temporarily unavailable. Please try again later.')
              : (bn ? 'ছবি লোড হয়নি। আবার চেষ্টা করুন।' : 'Photo could not load. Please retry.'))
          }
        }
      }
    }
    for (let i = 0; i < Math.min(2, photos.length); i++) load()
    return () => {
      active = false
      controller.abort()
      objectUrls.forEach(source => URL.revokeObjectURL(source))
    }
  }, [photos, visible, open, url, userInfo?.token, bn])

  const upload = async event => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length || !visible) return
    if (files.length + photos.length > 10) {
      setMessageIsError(true)
      setMessage(text('সর্বোচ্চ ১০টি ছবি রাখা যাবে।', 'You can keep up to 10 photos.'))
      return
    }
    setBusy(true)
    setMessageIsError(false)
    setMessage('')
    try {
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > MAX_FILE_SIZE) {
          throw new Error('invalid')
        }
        setMessage(file.size > UPLOAD_TARGET_SIZE ? text('ছবি প্রস্তুত করা হচ্ছে…', 'Preparing photo…') : '')
        const prepared = await prepareImage(file)
        const image = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(prepared)
        })
        setMessage('')
        setUploading({ image, progress: 0, name: file.name })
        const { data } = await axios.post(url, { image }, {
          headers,
          onUploadProgress: event => {
            if (event.total) setUploading(previous => previous && { ...previous, progress: Math.min(99, Math.round(event.loaded / event.total * 100)) })
          }
        })
        setPhotos(data.photos)
        setUploading(null)
      }
      setMessage(text('ছবি যোগ হয়েছে।', 'Photos added.'))
    } catch (error) {
      const invalid = error.message === 'invalid' || error.response?.status === 400
      setMessageIsError(true)
      setMessage(invalid
        ? text('JPEG, PNG বা WebP ছবি দিন; প্রতি ছবি সর্বোচ্চ ১০ MB এবং মোট ১০টি।', 'Use JPEG, PNG or WebP up to 10 MB each, with at most 10 photos.')
        : text('ছবি আপলোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।', 'Could not upload the photo. Check the connection and try again.'))
      try { const { data } = await axios.get(url, { headers }); setPhotos(data.photos) } catch {}
    } finally { setUploading(null); setBusy(false) }
  }

  const remove = async photo => {
    setBusy(true)
    try {
      const { data } = await axios.delete(url, { headers, params: { photo: photo.id } })
      setPhotos(data.photos)
      setMessageIsError(false)
      setMessage(text('ছবি সরানো হয়েছে।', 'Photo removed.'))
    } catch { setMessageIsError(true); setMessage(text('ছবি সরানো যায়নি।', 'Could not remove photo.')) }
    finally { setBusy(false); setPhotoToRemove(null) }
  }


  const saveVisibility = async () => {
    if (!PUBLIC_PROFILE_PHOTOS_ENABLED) return
    setBusy(true)
    try {
      const { data } = await axios.patch(url, { visibility: draftVisibility }, { headers })
      setVisibility(data.visibility)
      setMessageIsError(false)
      setMessage(text('ছবির গোপনীয়তা সেটিংস সংরক্ষিত হয়েছে।', 'Photo privacy settings saved.'))
      setConfirmPublic(false)
    } catch {
      setMessageIsError(true)
      setMessage(text('সেটিংস সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', 'Could not save settings. Try again.'))
      setConfirmPublic(false)
    } finally { setBusy(false) }
  }

  if (!visible && !own) return null
  return <section className={styles.panel}>
    <div className={styles.header}>
      <div className={styles.title}><span className={styles.icon}><PhotoLibraryOutlinedIcon /></span><div><h2>{text('প্রোফাইলের ছবি', 'Profile photos')}</h2></div></div>
      <div className={styles.headerActions}>
        {own && visible && <span className={styles.photoCount} aria-label={text(`${photos.length}টি ছবি, সর্বোচ্চ ১০টি`, `${photos.length} of 10 photos`)}>{photos.length}/10</span>}
        {own && <button type='button' className={styles.addPhoto} disabled={!visible || busy || photos.length >= 10} onClick={() => { setOpen(true); input.current?.click() }} aria-label={text('ছবি যোগ করুন', 'Add photos')} title={text('ছবি যোগ করুন', 'Add photos')}>
          <FileUploadOutlinedIcon aria-hidden='true' fontSize='small' /><span className={styles.addText}>{text('ছবি যোগ করুন', 'Add photos')}</span>
        </button>}
        <button type='button' className={styles.togglePhotos} aria-expanded={open} aria-controls='profile-photos-content' onClick={() => setOpen(value => !value)} aria-label={text(open ? 'ছবির অংশ বন্ধ করুন' : 'ছবির অংশ খুলুন', open ? 'Close photo section' : 'Open photo section')}>
          {open ? '−' : '+'}
        </button>
      </div>
    </div>
    {own && !visible && message && <p className={`${styles.message} ${styles.error}`} role='alert'>{message}</p>}
    {messageIsError && (own || visible) && <div className={styles.recovery}>
      {sessionExpired ? <Link href='/login'>{text('আবার লগইন করুন', 'Sign in again')}</Link> : <button type='button' disabled={busy} onClick={() => { setMessage(''); setMessageIsError(false); setRetry(value => value + 1) }}>{text('আবার চেষ্টা করুন', 'Retry loading photos')}</button>}
    </div>}
    {own && <input ref={input} type='file' accept='image/jpeg,image/png,image/webp' multiple hidden onChange={upload} />}
    <div id='profile-photos-content' hidden={!open}>
    {PUBLIC_PROFILE_PHOTOS_ENABLED && own && visible && <details className={styles.privacySettings}>
      <summary>{text('ছবির গোপনীয়তা সেটিংস', 'Photo privacy settings')}</summary>
      <label htmlFor='photo-visibility'>{text('কে আপনার ছবিগুলো দেখতে পারবেন?', 'Who can see your photos?')}</label>
      <select id='photo-visibility' value={draftVisibility} disabled={busy} onChange={event => setDraftVisibility(event.target.value)}>
        <option value='accepted'>{text('শুধু গৃহীত প্রস্তাবের সদস্য ও অ্যাডমিন', 'Accepted matches and admins')}</option>
        <option value='public'>{text('সবার জন্য উন্মুক্ত (লগইন ছাড়াও)', 'Public (including visitors)')}</option>
      </select>
      <p>{text('এই সেটিং আপনার বর্তমান ও ভবিষ্যতে যোগ করা সব ছবির জন্য প্রযোজ্য।', 'This setting applies to all current and future photos.')}</p>
      <button type='button' className={styles.settingsSave} disabled={busy || draftVisibility === visibility} onClick={() => draftVisibility === 'public' ? setConfirmPublic(true) : saveVisibility()}>{text('সেটিংস সংরক্ষণ করুন', 'Save settings')}</button>
    </details>}
    {message && <p className={`${styles.message} ${messageIsError ? styles.error : ''}`} role={messageIsError ? 'alert' : 'status'}>{message}</p>}
    {uploading && <div className={styles.uploadPreview}>
      <Image src={uploading.image} alt={text('আপলোড হচ্ছে', 'Uploading')} width={800} height={800} unoptimized />
      <div className={styles.progressCaption}><span>{text('আপলোড হচ্ছে', 'Uploading')}</span><span>{uploading.progress}%</span></div>
      <progress className={styles.progress} value={uploading.progress} max={100} aria-label={text('ছবি আপলোডের অগ্রগতি', 'Photo upload progress')} />
      {uploading.progress === 99 && <p className={styles.message}>{text('ছবি সংরক্ষণ সম্পন্ন হওয়ার অপেক্ষায়…', 'Finishing photo storage…')}</p>}
    </div>}
    {photos.length > 0 ? <div className={styles.gallery}>
      {photos.map((photo, index) => <figure key={photo.id}>
        <button type='button' className={styles.openPhoto} onClick={() => setViewIndex(index)} aria-label={text(`ছবি ${index + 1} বড় করে দেখুন`, `View photo ${index + 1}`)}>
          {photoSources[photo.id] ? <Image src={photoSources[photo.id]} alt='' width={800} height={800} unoptimized /> :
            <span className={styles.photoPlaceholder}>{photoSources[photo.id] === null ? text('ছবি লোড হয়নি', 'Photo could not load') : text('ছবি লোড হচ্ছে…', 'Loading photo…')}</span>}
        </button>
        {own && <button type='button' className={styles.removePhoto} disabled={busy} onClick={() => setPhotoToRemove(photo)}
          aria-label={text(`ছবি ${index + 1} সরান`, `Remove photo ${index + 1}`)} title={text('ছবি সরান', 'Remove photo')}>
          <DeleteOutlineRoundedIcon aria-hidden='true' />
        </button>}
      </figure>)}
    </div> : <p className={styles.empty}>{text(own ? 'এখনও কোনো ছবি যোগ করা হয়নি। প্রতি ছবি সর্বোচ্চ ১০ MB।' : 'এখনও কোনো ছবি যোগ করা হয়নি।', own ? 'No photos yet. Each photo can be up to 10 MB.' : 'No photos yet.')}</p>}
    </div>
    <Dialog open={viewIndex !== null && Boolean(photos[viewIndex])} onClose={() => setViewIndex(null)}
      aria-label={text('ছবি বড় করে দেখুন', 'View photo')} fullScreen
      PaperProps={{ className: styles.viewer }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') setViewIndex(current => Math.max(0, current - 1))
        if (event.key === 'ArrowRight') setViewIndex(current => Math.min(photos.length - 1, current + 1))
      }}>
      {viewIndex !== null && photos[viewIndex] && <>
        <div className={styles.viewerTop}>
          <span>{viewIndex + 1} / {photos.length}</span>
          <button type='button' onClick={() => setViewIndex(null)} aria-label={text('বন্ধ করুন', 'Close')}>×</button>
        </div>
        <div className={styles.viewerImage}>
          {photoSources[photos[viewIndex].id] ? <Image src={photoSources[photos[viewIndex].id]} alt={text('প্রোফাইলের ছবি', 'Profile photo') + ' ' + (viewIndex + 1)} width={1000} height={1000} unoptimized /> :
            <p role='status'>{photoSources[photos[viewIndex].id] === null ? text('ছবি লোড হয়নি', 'Photo could not load') : text('ছবি লোড হচ্ছে…', 'Loading photo…')}</p>}
        </div>
        <div className={styles.viewerActions}>
          <button type='button' disabled={viewIndex === 0} onClick={() => setViewIndex(index => index - 1)}><span aria-hidden='true'>←</span> {text('আগের ছবি', 'Previous')}</button>
          <button type='button' disabled={viewIndex === photos.length - 1} onClick={() => setViewIndex(index => index + 1)}>{text('পরের ছবি', 'Next')} <span aria-hidden='true'>→</span></button>
        </div>
      </>}
    </Dialog>
    <Dialog open={PUBLIC_PROFILE_PHOTOS_ENABLED && confirmPublic} onClose={() => { if (!busy) setConfirmPublic(false) }} aria-labelledby='public-photo-title' aria-describedby='public-photo-description' PaperProps={{ className: styles.dialog }}>
      <DialogTitle id='public-photo-title' className={styles.dialogTitle}>{text('সব ছবি উন্মুক্ত করবেন?', 'Make all photos public?')}</DialogTitle>
      <DialogContent id='public-photo-description' className={styles.dialogContent}>{text('আপনার বর্তমান ও ভবিষ্যতে যোগ করা ছবিগুলো লগইন ছাড়াই যে কেউ দেখতে ও সংরক্ষণ করতে পারবেন। পরে ব্যক্তিগত করলেও অন্যের সংরক্ষিত কপি সরানো যাবে না।', 'Anyone can view and save your current and future photos without signing in. Making them private later will not remove copies others have saved.')}</DialogContent>
      <DialogActions className={styles.dialogActions}>
        <button type='button' className={styles.dialogCancel} disabled={busy} onClick={() => setConfirmPublic(false)}>{text('বাতিল', 'Cancel')}</button>
        <button type='button' className={styles.settingsSave} disabled={busy} onClick={saveVisibility}>{text(busy ? 'সংরক্ষণ হচ্ছে…' : 'উন্মুক্ত করুন', busy ? 'Saving…' : 'Make public')}</button>
      </DialogActions>
    </Dialog>
    <Dialog open={Boolean(photoToRemove)} onClose={() => { if (!busy) setPhotoToRemove(null) }} aria-labelledby='remove-photo-title' aria-describedby='remove-photo-description' PaperProps={{ className: styles.dialog }}>
      <DialogTitle id='remove-photo-title' className={styles.dialogTitle}>{text('ছবিটি সরাতে চান?', 'Remove this photo?')}</DialogTitle>
      <DialogContent id='remove-photo-description' className={styles.dialogContent}>
        {text('নিশ্চিত করলে ছবিটি আপনার প্রোফাইল থেকে সরিয়ে দেওয়া হবে।', 'Confirm to remove this photo from your profile.')}
      </DialogContent>
      <DialogActions className={styles.dialogActions}>
        <button type='button' className={styles.dialogCancel} disabled={busy} onClick={() => setPhotoToRemove(null)}>{text('বাতিল', 'Cancel')}</button>
        <button type='button' className={styles.dialogDelete} disabled={busy} onClick={() => remove(photoToRemove)}>{busy ? text('সরানো হচ্ছে…', 'Removing…') : text('ছবি সরান', 'Remove photo')}</button>
      </DialogActions>
    </Dialog>
  </section>
}

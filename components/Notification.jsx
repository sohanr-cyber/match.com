import React, { forwardRef } from 'react'
import { SnackbarContent, useSnackbar } from 'notistack'
import { useRouter } from 'next/router'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ErrorRounded from '@mui/icons-material/ErrorRounded'
import WarningRounded from '@mui/icons-material/WarningRounded'
import InfoRounded from '@mui/icons-material/InfoRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import styles from '@/styles/Notification.module.css'

const variants = {
  success: { icon: CheckCircleRounded, en: 'Success', bn: 'সফল হয়েছে' },
  error: { icon: ErrorRounded, en: 'Something went wrong', bn: 'সমস্যা হয়েছে' },
  warning: { icon: WarningRounded, en: 'Please check', bn: 'খেয়াল করুন' },
  info: { icon: InfoRounded, en: 'Notice', bn: 'নতুন তথ্য' },
  default: { icon: InfoRounded, en: 'Notice', bn: 'নতুন তথ্য' }
}

const Notification = forwardRef(function Notification ({ id, message, variant = 'default', style, className }, ref) {
  const { closeSnackbar } = useSnackbar()
  const bn = useRouter().locale === 'bn'
  const { icon: Icon, en, bn: title } = variants[variant] || variants.default
  return <SnackbarContent ref={ref} style={style} className={`${styles.notice} ${className || ''}`} data-variant={variant}
    role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}>
    <Icon className={styles.icon} aria-hidden='true' />
    <div className={styles.body}><strong>{bn ? title : en}</strong><div>{message}</div></div>
    <button className={styles.close} type='button' onClick={() => closeSnackbar(id)} aria-label={bn ? 'বার্তা বন্ধ করুন' : 'Dismiss notification'}><CloseRounded /></button>
  </SnackbarContent>
})

export const notificationComponents = Object.fromEntries(Object.keys(variants).map(variant => [variant, Notification]))
export default Notification

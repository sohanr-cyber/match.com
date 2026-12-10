import jwt from 'jsonwebtoken'
import { parse } from 'cookie'
import { APP_SECRET, PROFILE_ACCESS_MODE } from '@/config'

export function viewerFromRequest (req) {
  try {
    const header = /^Bearer (\S+)$/i.exec(req.headers.authorization || '')
    const token = header ? header[1] : JSON.parse(parse(req.headers.cookie || '').userInfo || '{}').token
    return jwt.verify(token, APP_SECRET)?._id || null
  } catch { return null }
}
export const listingRequiresLogin = () => PROFILE_ACCESS_MODE === 'login_for_all'
export function loginRedirect (req) {
  const path = req.url?.startsWith('/') && !req.url.startsWith('//') ? req.url : '/profile/'
  return { redirect: { destination: '/login?next=' + encodeURIComponent(path), permanent: false } }
}

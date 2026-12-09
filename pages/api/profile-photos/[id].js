import { v2 as cloudinary } from 'cloudinary'
import nextConnect from 'next-connect'
import jwt from 'jsonwebtoken'
import { parse } from 'cookie'
import { APP_SECRET } from '@/config'
import db from '@/database/connection'
import User from '@/database/model/User'
import Proposal from '@/database/model/Proposal'
import ProfilePhotos from '@/database/model/ProfilePhotos'
import { connectedProposalStatuses } from '@/utility/proposal-timeline'
import { isValidObjectId } from '@/utility/helper'
import { isAuth } from '@/utils'
import { PUBLIC_PROFILE_PHOTOS_ENABLED, effectivePhotoVisibility } from '@/utility/photo-privacy'

export const config = { api: { bodyParser: { sizeLimit: '5mb' } } }
const handler = nextConnect()

async function getTarget (id) {
  return User.findOne(isValidObjectId(id) ? { _id: id } : { profileId: id }).select('_id').lean()
}

function cookieViewer (req) {
  try {
    const token = JSON.parse(parse(req.headers.cookie || '').userInfo || '{}').token
    return jwt.verify(token, APP_SECRET)._id
  } catch {
    return null
  }
}

handler.get(async (req, res) => {
  try {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
    await db.connect()
    const target = await getTarget(req.query.id)
    if (!target) return res.status(404).json({ error: 'Profile not found' })
    const header = /^Bearer (\S+)$/i.exec(req.headers.authorization || '')
    let viewer = cookieViewer(req)
    if (header) {
      try { viewer = jwt.verify(header[1], APP_SECRET)._id } catch { viewer = null }
    }
    if (viewer && !isValidObjectId(String(viewer))) viewer = null
    const own = String(viewer) === String(target._id)
    const viewerAccount = !viewer || own ? null : await User.findById(viewer).select('role').lean()
    const admin = viewerAccount?.role === 'admin'
    const record = await ProfilePhotos.findOne({ user: target._id }).lean()
    const visibility = effectivePhotoVisibility(record)
    const connected = visibility === 'public' || own || admin || (viewer && await Proposal.exists({
      status: { $in: connectedProposalStatuses },
      $or: [{ sender: viewer, reciever: target._id }, { sender: target._id, reciever: viewer }]
    }))
    if (!connected) return res.status(403).json({ error: 'Not authorized' })
    res.setHeader('Cache-Control', 'private, no-store')
    const photos = record?.photos || []
    if (req.query.photo) {
      if (!isValidObjectId(String(req.query.photo))) return res.status(404).end()
      const photo = photos.find(item => String(item._id) === req.query.photo)
      if (!photo) return res.status(404).end()
      res.setHeader('Content-Type', photo.contentType)
      res.setHeader('X-Content-Type-Options', 'nosniff')
      if (photo.publicId) {
        const download = cloudinary.utils.private_download_url(photo.publicId, photo.format, { resource_type: 'image', type: 'authenticated', expires_at: Math.floor(Date.now() / 1000) + 60 })
        const response = await fetch(download)
        if (!response.ok) return res.status(502).json({ error: 'Could not load photo' })
        return res.status(200).send(Buffer.from(await response.arrayBuffer()))
      }
      if (!photo.data) return res.status(404).end()
      const bytes = Buffer.isBuffer(photo.data) ? photo.data : photo.data.buffer
      return res.status(200).send(bytes)
    }
    return res.status(200).json({ visibility, photos: photos.map(photo => ({ id: String(photo._id), createdAt: photo.createdAt })) })
  } catch {
    return res.status(500).json({ error: 'Could not load photos' })
  }
})

handler.use(isAuth)

handler.patch(async (req, res) => {
  try {
    if (!PUBLIC_PROFILE_PHOTOS_ENABLED) return res.status(403).json({ error: 'Public photo settings are currently disabled' })
    const visibility = req.body?.visibility
    if (!['accepted', 'public'].includes(visibility)) return res.status(400).json({ error: 'Invalid visibility' })
    await db.connect()
    const target = await getTarget(req.query.id)
    if (!target) return res.status(404).json({ error: 'Profile not found' })
    if (String(target._id) !== String(req.user._id)) return res.status(403).json({ error: 'Not authorized' })
    await ProfilePhotos.updateOne({ user: target._id }, { $set: { visibility }, $setOnInsert: { user: target._id, photos: [] } }, { upsert: true, runValidators: true })
    return res.status(200).json({ visibility })
  } catch {
    return res.status(500).json({ error: 'Could not update photo settings' })
  }
})


handler.post(async (req, res) => {
  let uploaded
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ error: 'Photo storage not configured' })
    await db.connect()
    const target = await getTarget(req.query.id)
    if (!target) return res.status(404).json({ error: 'Profile not found' })
    if (String(target._id) !== String(req.user._id)) return res.status(403).json({ error: 'Not authorized' })
    const image = req.body?.image
    if (typeof image !== 'string' || image.length > 4200000) return res.status(400).json({ error: 'Invalid image' })
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image)
    if (!match) return res.status(400).json({ error: 'Invalid image' })
    const bytes = Buffer.from(match[2], 'base64')
    const jpeg = bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    const png = bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    const webp = bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
    if (!bytes.length || bytes.length > 3 * 1024 * 1024 || !({ jpeg, png, webp })[match[1]]) return res.status(400).json({ error: 'Invalid image' })
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
    await ProfilePhotos.updateOne({ user: target._id }, { $setOnInsert: { user: target._id, photos: [] } }, { upsert: true })
    uploaded = await cloudinary.uploader.upload(image, { resource_type: 'image', type: 'authenticated', folder: 'profile-photos' })
    const record = await ProfilePhotos.findOneAndUpdate(
      { user: target._id, $expr: { $lt: [{ $size: '$photos' }, 10] } },
      { $push: { photos: { publicId: uploaded.public_id, format: uploaded.format, contentType: 'image/' + match[1] } } },
      { new: true, runValidators: true }
    ).select('photos._id photos.createdAt')
    if (!record) {
      await cloudinary.uploader.destroy(uploaded.public_id, { resource_type: 'image', type: 'authenticated' })
      uploaded = null
      return res.status(400).json({ error: 'Maximum of 10 photos' })
    }
    uploaded = null
    return res.status(201).json({ photos: record.photos.map(photo => ({ id: String(photo._id), createdAt: photo.createdAt })) })
  } catch {
    if (uploaded) await cloudinary.uploader.destroy(uploaded.public_id, { resource_type: 'image', type: 'authenticated' }).catch(() => {})
    return res.status(500).json({ error: 'Could not save photo' })
  }
})

handler.delete(async (req, res) => {
  try {
    await db.connect()
    const target = await getTarget(req.query.id)
    if (!target) return res.status(404).json({ error: 'Profile not found' })
    if (String(target._id) !== String(req.user._id)) return res.status(403).json({ error: 'Not authorized' })
    if (!isValidObjectId(String(req.query.photo || ''))) return res.status(400).json({ error: 'Invalid photo' })
    const existing = await ProfilePhotos.findOne({ user: target._id })
    const photo = existing?.photos.id(req.query.photo)
    if (photo?.publicId) {
      cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
      const result = await cloudinary.uploader.destroy(photo.publicId, { resource_type: 'image', type: 'authenticated' })
      if (!['ok', 'not found'].includes(result.result)) return res.status(502).json({ error: 'Could not remove photo' })
    }
    const record = await ProfilePhotos.findOneAndUpdate({ user: target._id }, { $pull: { photos: { _id: req.query.photo } } }, { new: true }).select('photos._id photos.createdAt')
    return res.status(200).json({ photos: (record?.photos || []).map(photo => ({ id: String(photo._id), createdAt: photo.createdAt })) })
  } catch {
    return res.status(500).json({ error: 'Could not delete photo' })
  }
})

export default handler

import { v2 as cloudinary } from 'cloudinary'

// Vercel injects these at runtime. Never ship credentials in client bundles.
export function configurePhotoStorage () {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret, CLOUDINARY_URL: connectionUrl } = process.env
  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })
  } else if (connectionUrl) {
    const parsed = new URL(connectionUrl)
    if (parsed.protocol !== 'cloudinary:' || !parsed.hostname || !parsed.username || !parsed.password) throw new Error('Photo storage not configured')
    cloudinary.config({ cloud_name: parsed.hostname, api_key: decodeURIComponent(parsed.username), api_secret: decodeURIComponent(parsed.password), secure: true })
  } else {
    const error = new Error('Photo storage not configured')
    error.code = 'PHOTO_STORAGE_NOT_CONFIGURED'
    throw error
  }
  return cloudinary
}

const assert = require('node:assert/strict')
const fs = require('fs')
const vm = require('vm')
const babel = require('next/dist/compiled/babel/core')
function load (file, imports, globals = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { filename: file, presets: ['next/babel'], babelrc: false, configFile: false, caller: { name: 'test', supportsStaticESM: false } }).code
  const module = { exports: {} }
  vm.runInNewContext(code, { module, exports: module.exports, Buffer, console, process, URL, AbortSignal, require: key => Object.hasOwn(imports, key) ? imports[key] : require(key), ...globals })
  return module.exports
}
const owner = '111111111111111111111111', outsider = '222222222222222222222222', photo = '333333333333333333333333'
let configured = false, fetched = false, connected = false, admin = false, storageMissing = false
const cloudinary = { config () { configured = true }, utils: { private_download_url () { assert(configured); return 'https://api.cloudinary.com/protected-test' } } }
const env = process.env
const keys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'CLOUDINARY_URL']
const savedEnv = keys.map(key => [key, env[key]])
const storage = load('utility/cloudinary-storage.js', { cloudinary: { v2: cloudinary } })
for (const key of keys) delete env[key]
assert.throws(() => storage.configurePhotoStorage(), error => error.code === 'PHOTO_STORAGE_NOT_CONFIGURED')
env.CLOUDINARY_URL = 'cloudinary://test-key:test-secret@test-cloud'
storage.configurePhotoStorage(); assert(configured)
for (const [key, value] of savedEnv) { if (value === undefined) delete env[key]; else env[key] = value }
const routes = {}
const handler = Object.fromEntries(['get', 'post', 'patch', 'delete', 'use'].map(method => [method, fn => { routes[method] = fn; return handler }]))
load('pages/api/profile-photos/[id].js', {
  cloudinary: { v2: cloudinary }, 'next-connect': () => handler,
  jsonwebtoken: { verify (token) { if (token === 'invalid') throw Error('Invalid'); return { _id: token } } },
  cookie: { parse: () => ({}) }, '@/config': { APP_SECRET: 'test-only' },
  '@/database/connection': { connect: async () => {} },
  '@/database/model/User': { findOne: () => ({ select: () => ({ lean: async () => ({ _id: owner }) }) }), findById: () => ({ select: () => ({ lean: async () => ({ role: admin ? 'admin' : 'user' }) }) }) },
  '@/database/model/Proposal': { exists: async () => connected },
  '@/database/model/ProfilePhotos': { findOne: () => ({ lean: async () => ({ photos: [{ _id: photo, publicId: 'test', format: 'png', contentType: 'image/png' }] }) }) },
  '@/utility/proposal-timeline': { connectedProposalStatuses: ['accepted'] },
  '@/utility/helper': { isValidObjectId: value => /^[a-f0-9]{24}$/.test(value) },
  '@/utils': { isAuth () {} },
  '@/utility/photo-privacy': { PUBLIC_PROFILE_PHOTOS_ENABLED: false, effectivePhotoVisibility: () => 'accepted' },
  '@/utility/cloudinary-storage': { configurePhotoStorage () { if (storageMissing) { const e = Error('Missing'); e.code = 'PHOTO_STORAGE_NOT_CONFIGURED'; throw e }; configured = true } }
}, { fetch: async () => { fetched = true; return { ok: true, arrayBuffer: async () => Buffer.from([137, 80, 78, 71]) } } })
async function request (token, wantPhoto = true) {
  fetched = false
  const req = { headers: token ? { authorization: 'Bearer ' + token } : {}, query: { id: 'test-profile', ...(wantPhoto ? { photo } : {}) } }
  const res = { statusCode: 200, setHeader () {}, status (code) { this.statusCode = code; return this }, json (body) { this.body = body; return this }, send (body) { this.body = body; return this }, end () {} }
  await routes.get(req, res)
  return res
}
;(async () => {
  assert.equal((await request()).statusCode, 401); assert.equal(fetched, false)
  assert.equal((await request('invalid')).statusCode, 401); assert.equal(fetched, false)
  assert.equal((await request(outsider)).statusCode, 403); assert.equal(fetched, false)
  assert.equal((await request(owner)).statusCode, 200); assert(fetched)
  connected = true; assert.equal((await request(outsider)).statusCode, 200)
  connected = false; admin = true; assert.equal((await request(outsider)).statusCode, 200)
  admin = false; storageMissing = true
  assert.equal((await request(owner)).statusCode, 503); assert.equal(fetched, false)
  assert.equal((await request(owner, false)).statusCode, 200)
  console.log('Photo delivery passed: owner, accepted match, admin; anonymous and unrelated viewers denied; missing configuration handled; connection-string configuration supported.')
})().catch(error => { console.error(error); process.exitCode = 1 })

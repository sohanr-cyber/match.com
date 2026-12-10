/* Imports user-supplied anonymous records as unpublished demo drafts only. */
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const crypto = require('crypto')
const mongoose = require('mongoose')
const { loadEnvConfig } = require('@next/env')

const input = process.argv[2]
if (!input) throw new Error('Usage: node scripts/import-anonymous-biodata.cjs <json-file> [--apply]')
const data = JSON.parse(fs.readFileSync(input, 'utf8'))
if (data.count !== 10 || data.profiles?.length !== 10) throw new Error('Expected exactly ten source records')
const fingerprint = crypto.createHash('sha256').update(JSON.stringify(data.profiles)).digest('hex').slice(0, 16)
const categories = ['government', 'private', 'business', 'self_employed', 'agriculture', 'student', 'homemaker', 'not_working', 'retired', 'other']
function model (name) {
  const source = fs.readFileSync(path.join(__dirname, '../database/model', `${name}.js`), 'utf8')
    .replace(/^import .*$/gm, '').replace(/export default (\w+);?/, 'module.exports = $1')
  const context = { mongoose, professionCategoryValues: categories, FREE_CONNECTIONS: 3, module: { exports: {} } }
  vm.runInNewContext(source, context, { filename: `${name}.js` })
  return context.module.exports
}
const models = Object.fromEntries(['User', 'Personal', 'Address', 'Education', 'Family', 'Physical', 'Religion', 'Expectation'].map(n => [n, model(n)]))
const digits = s => String(s || '').replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c))
const text = fields => fields.filter(f => f.answer?.trim()).map(f => `${f.question}: ${f.answer}`).join('\n\n')
const names = ['রিদম হাসান', 'নূর রহমান', 'আফনান ইসলাম', 'মাহি আহমেদ', 'নাওয়ার হোসেন', 'রাইয়ান করিম', 'ইনায়াত রহমান', 'তাসনিম আহমেদ', 'আরিশ হাসান', 'সামি ইসলাম']
const educationTypes = { 'জেনারেল': 'General', 'আলিয়া': 'Alia', 'কওমি': 'Koumi' }
const skinColors = { 'শ্যামলা': 'Brown', 'উজ্জ্বল শ্যামলা': 'Light Brown', 'উজ্জল শ্যামলা': 'Light Brown', 'ফর্সা': 'Fair', 'উজ্জ্বল ফর্সা': 'Very Fair' }
const statuses = { 'অবিবাহিত': 'Never Married', 'ডিভোর্সড': 'Divorced', 'বিধবা': 'Widowed', 'বিপত্নীক': 'Widowed' }
function height (value) {
  const m = digits(value).match(/(\d+)\s*['’′]\s*(\d+)/)
  return m ? Number(m[1]) * 12 + Number(m[2]) : undefined
}
function mapRecord (p, index) {
  const general = p.general_details.split('\n').map(s => s.trim()).filter(Boolean)
  const g = {}
  for (let i = 0; i < general.length; i += 2) g[general[i]] = general[i + 1]
  const section = title => p.sections.find(s => s.section === title)?.fields || []
  const ed = section('শিক্ষাগত যোগ্যতা'), fam = section('পারিবারিক তথ্য'), rel = section('ব্যক্তিগত তথ্য')
  const job = section('পেশাগত তথ্য'), marriage = section('বিয়ে সংক্রান্ত তথ্য'), ex = section('প্রত্যাশিত জীবনসঙ্গী')
  const get = (fields, pattern) => fields.find(f => pattern.test(f.question))?.answer?.trim() || ''
  const id = new mongoose.Types.ObjectId(), now = new Date()
  const profession = get(job, /^পেশা$/) || g['পেশা'] || ''
  const professionCategory = /শিক্ষার্থী/.test(profession) ? 'student' : /ব্যবসা/.test(profession) ? 'business' : /বেসরকারি/.test(profession) ? 'private' : /সরকারি/.test(profession) ? 'government' : 'other'
  const school = ed.filter(f => /শিক্ষাপ্রতিষ্ঠানের নাম/.test(f.question)).at(-1)?.answer || ''
  const qualification = get(ed, /স্নাতকোত্তর/) ? 'Masters' : get(ed, /স্নাতক \/|স্নাতক \(/) ? 'Bachelors' : get(ed, /^এইচ/) ? 'HSC' : 'SSC'
  const sourceSummary = `উৎস: ${data.source}\nডেমো খসড়া; পরিচয় ও যোগাযোগের তথ্য পরীক্ষামূলক।\nজন্মের মাস ও বছর: ${g['জন্মসন'] || 'দেওয়া নেই'}\nলিঙ্গ ও পূর্ণ জন্মতারিখ দেওয়া নেই; অনুমান করা হয়নি।`
  const user = { _id: id, name: `${names[index]} (ডেমো)`, profileId: `I${fingerprint.slice(0, 8)}${String(index + 1).padStart(2, '0')}`,
    email: `import.${fingerprint}.${index + 1}@example.invalid`, phone: `TEST-${fingerprint}-${index + 1}`,
    maritalStatus: statuses[g['বৈবাহিক অবস্থা']] || g['বৈবাহিক অবস্থা'], height: height(g['উচ্চতা']),
    skinColor: skinColors[g['গাত্রবর্ণ']] || g['গাত্রবর্ণ'], profession, professionCategory,
    educationType: educationTypes[get(ed, /^শিক্ষার মাধ্যম$/)] || get(ed, /^শিক্ষার মাধ্যম$/), education: qualification, institute: school,
    active: false, approved: false, isVerified: false, isDemo: true, role: 'user', connectionCredits: 3,
    createdAt: now, updatedAt: now }
  const child = fields => ({ user: id, ...fields, createdAt: now, updatedAt: now })
  const religion = {}
  const mapping = { outfit: /ঘরের বাহিরে/, outfitDate: /নিকাব সহ/, beard: /সুন্নতি দাড়ি/, sunnah: /টাখনুর/, prayer: /প্রতিদিন পাঁচ/, missingPrayer: /সাধারণত সপ্তাহে/, mahram: /মাহরাম\/নন/, quranRecitation: /কুরআন তিল/, watch: /নাটক \/ সিনেমা/, books: /ইসলামি বই/, scholars: /আলেমের নাম/, regularDeeds: /বিশেষ মেহনতে/ }
  for (const [key, pattern] of Object.entries(mapping)) religion[key] = get(rel, pattern)
  religion.dowry = get(marriage, /উপহার আশা/)
  const ageNumbers = digits(get(ex, /^বয়স$/)).match(/\d+/g)?.map(Number) || []
  const heights = [...digits(get(ex, /^উচ্চতা$/)).matchAll(/(\d+)\s*['’′]\s*(\d+)/g)].map(m => Number(m[1]) * 12 + Number(m[2]))
  const massText = digits(g['ওজন']).match(/\d+(?:\.\d+)?/)
  return {
    User: user,
    Personal: child({ firstName: names[index], lastName: '(ডেমো)', maritalStatus: user.maritalStatus, bornAt: g['জন্মসন'] }),
    Address: child({ email: user.email, phone: user.phone }),
    Family: child({ familyDescription: text(fam), eStatus: get(fam, /পারিবারিক অর্থনৈতিক/), agreement: get(marriage, /^অভিভাবক/) }),
    Physical: child({ height: user.height, skinColor: user.skinColor, blood: g['রক্তের গ্রুপ'], mass: massText ? Number(massText[0]) : undefined, issue: get(rel, /মানসিক বা শারীরিক/) }),
    Religion: child(religion),
    Education: child({ educationType: user.educationType, education: qualification, institute: school, profession,
      ssc: get(ed, /^এস\.এস/), hsc: get(ed, /^এইচ/), hons: get(ed, /^স্নাতক \//), masters: get(ed, /^স্নাতকোত্তর/),
      studyAfter: get(marriage, /পড়াশোনা/), jobAfter: get(marriage, /চাকর/),
      more: [sourceSummary, 'শিক্ষা\n' + text(ed), 'পেশা\n' + text(job), 'ব্যক্তিগত তথ্য\n' + text(rel), 'বিয়ে সংক্রান্ত তথ্য\n' + text(marriage)].join('\n\n') }),
    Expectation: child({ minAge: ageNumbers[0], maxAge: ageNumbers.length === 2 ? ageNumbers[1] : undefined,
      minHeight: heights[0], maxHeight: heights.length === 2 ? heights[1] : undefined,
      meritalStatuses: statuses[get(ex, /^বৈবাহিক অবস্থা$/)] ? [statuses[get(ex, /^বৈবাহিক অবস্থা$/)]] : [], description: text(ex) })
  }
}
async function main () {
  const records = data.profiles.map(mapRecord)
  for (const record of records) for (const [name, doc] of Object.entries(record)) {
    const instance = new models[name](doc)
    await instance.validate()
    record[name] = instance.toObject()
  }
  console.log(JSON.stringify({ records: records.length, sourceFingerprint: fingerprint, validation: 'passed', active: false, verified: false, phones: 'Non-working TEST placeholders', missing: ['Explicit gender', 'Full birth date', 'Own address'], profileIds: records.map(r => r.User.profileId) }))
  if (!process.argv.includes('--apply')) return
  loadEnvConfig(process.cwd())
  const uri = process.env.MONGODB_URI || process.env.MONGODB_URI_PRODUCTION
  if (!uri) throw new Error('Database connection is not configured')
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
  const session = await mongoose.startSession()
  let inserted = 0, existing = 0
  try {
    await session.withTransaction(async () => {
      inserted = 0; existing = 0
      for (const record of records) {
        const previous = await models.User.collection.findOne({ profileId: record.User.profileId }, { session })
        if (previous) {
          if (previous.email !== record.User.email || previous.isDemo !== true) throw new Error('Import identifier collision')
          for (const [name, Model] of Object.entries(models)) if (name !== 'User' && !await Model.collection.findOne({ user: previous._id }, { session })) throw new Error('Existing import has incomplete child records')
          existing++; continue
        }
        for (const [name, doc] of Object.entries(record)) await models[name].collection.insertOne(doc, { session })
        inserted++
      }
    })
    const ids = records.map(r => r.User.profileId)
    const saved = await models.User.collection.find({ profileId: { $in: ids } }).toArray()
    if (saved.length !== 10 || saved.some(u => u.active || u.approved || u.isVerified)) throw new Error('Draft verification failed')
    const counts = {}
    for (const [name, Model] of Object.entries(models)) if (name !== 'User') {
      counts[name] = await Model.collection.countDocuments({ user: { $in: saved.map(u => u._id) } })
      if (counts[name] !== 10) throw new Error('Linked section count mismatch: ' + name)
    }
    console.log(JSON.stringify({ inserted, alreadyPresent: existing, verifiedDraftProfiles: saved.length, linkedSectionCounts: counts }))
  } finally { await session.endSession(); await mongoose.disconnect() }
}
main().catch(async error => { console.error(error.message); await mongoose.disconnect(); process.exitCode = 1 })

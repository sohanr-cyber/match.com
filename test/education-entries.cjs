const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const babel = require('next/dist/compiled/babel/core')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const mongoose = require('mongoose')

function load(path, imports = {}) {
  const compiled = babel.transformSync(fs.readFileSync(path, 'utf8'), {
    filename: path, presets: ['next/babel'], babelrc: false, configFile: false,
    caller: { name: 'test', supportsStaticESM: false },
  }).code
  const module = { exports: {} }
  vm.runInNewContext(compiled, {
    module, exports: module.exports, console,
    require: name => Object.hasOwn(imports, name) ? imports[name]
      : name.endsWith('.css') ? {} : require(name),
  })
  return module.exports
}
const api = load('utility/education.js')
const entries = [
  { educationType: 'General', level: 'Masters', studyStatus: 'in_progress', subject: 'Physics', institute: 'University of Dhaka', session: '2025–26', passingYear: '2020' },
  { educationType: 'General', level: 'SSC', studyStatus: 'completed', subject: 'Science', passingYear: '২০২০', session: 'hidden session' },
]
const clean = api.validateEducationEntries(entries)
assert.equal(clean[0].passingYear, '')
assert.equal(clean[1].session, '')
assert.equal(clean[1].passingYear, '২০২০')
assert.equal(api.educationSummary(clean).education, 'Masters')
assert.equal(api.educationSummary(clean).studyStatus, 'in_progress')
assert.equal(api.getEducationEntries({}, {}).length, 1)
const legacy = api.getEducationEntries({ ssc: 'Existing free-text record', subject: 'Physics' }, { education: 'BSC', educationType: 'General' })
assert.equal(legacy[0].level, 'BSC')
assert.equal(legacy[0].studyStatus, '')
assert.equal(api.getEducationEntries({ entries: clean }, { education: 'Outdated' })[0].level, 'Masters')
assert.equal(api.getEducationLevel({ educationType: 'Technical', level: 'Diploma' })[3], 'technology')
assert.equal(api.getEducationLevel({ educationType: 'Alia', level: 'Dakhil' })[3], 'group')
assert.throws(() => api.validateEducationEntries([]))
assert.throws(() => api.validateEducationEntries([{ ...entries[0], studyStatus: '' }]))
assert.throws(() => api.validateEducationEntries([{ ...entries[1], passingYear: '20xx' }]))
assert.throws(() => api.validateEducationEntries([{ ...entries[0], level: { $gt: '' } }]))
const Education = load('database/model/Education.js').default
const record = new Education({ user: new mongoose.Types.ObjectId(), entries: clean, ssc: 'Keep legacy data' })
assert.equal(record.validateSync(), undefined)
assert.equal(record.toObject().entries.length, 2)
assert.equal(record.toObject().ssc, 'Keep legacy data')
const reloaded = new Education(record.toObject())
assert.equal(reloaded.entries[0].subject, 'Physics')
record.entries[1].studyStatus = 'unknown'
assert.ok(record.validateSync())

const Fields = load('components/Profile/Update/EducationEntries.jsx', {
  '@/utility/education': api, '@/utility/institutes': { instituteOptions: [] },
}).default
for (const locale of ['bn', 'en']) {
  const render = items => renderToStaticMarkup(React.createElement(Fields, { entries: items, onChange() {}, ln: locale }))
  const blank = render([api.emptyEducationEntry()])
  assert.equal((blank.match(/<fieldset/g) || []).length, 1)
  assert.ok(!blank.includes('name="exam"'))
  const multiple = render(clean)
  assert.equal((multiple.match(/<fieldset/g) || []).length, 2)
  assert.ok(multiple.includes('qualification-0-session'))
  assert.ok(!multiple.includes('qualification-0-year'))
  assert.ok(multiple.includes('qualification-1-year'))
  assert.ok(!multiple.includes('qualification-1-session'))
  assert.ok(multiple.includes('<select id="qualification-1-subject"'))
}
const completion = load('utility/profile-completion.js', { './education': api }).calculateProfileCompletion
const result = completion({ user: { professionCategory: 'student' }, education: { entries: clean } })
assert.equal(result.sections.education.complete, true)
assert.equal(completion({ education: { entries: [{ ...clean[0], studyStatus: '' }] } }).sections.education.complete, false)

async function verifySave() {
  let savedUser, savedEducation, userOptions, sectionOptions
  const Repository = load('database/repository/education-repository.js', {
    '@/utility/education': api,
    '@/utility/professions': { validateProfessionCategory() {} },
    '../connection': { connect: async () => {} },
    '../model/User': { db: { transaction: async callback => callback('transaction') },
      updateOne: async (_, update, options) => {
        savedUser = update.$set; userOptions = options; return { matchedCount: 1 }
      } },
    '../model/Education': { findOneAndUpdate: async (_, update, options) => {
      savedEducation = update.$set; sectionOptions = options;
      return { toObject: () => update.$set }
    } },
  }).default
  const repository = new Repository()
  await repository.UpdateEducation('id', { entries, professionCategory: 'student', education: 'Stale summary' })
  assert.equal(savedEducation.entries.length, 2)
  assert.equal(savedUser.education, 'Masters')
  assert.equal(savedUser.studyStatus, 'in_progress')
  assert.equal(savedUser.session, '2025–26')
  assert.equal(userOptions.session, 'transaction')
  assert.equal(sectionOptions.session, 'transaction')
  await repository.UpdateEducation('id', { entries: [entries[1]] })
  assert.equal(savedUser.education, 'SSC')
  assert.equal(savedUser.session, '')
  assert.equal(savedEducation.entries.length, 1)
  await assert.rejects(repository.UpdateEducation('id', { entries: [] }))
  console.log('Passed education field rules, legacy loading, single/multiple entry rendering, schema round-trip, completion and transactional summary updates.')
}
verifySave().catch(error => { console.error(error); process.exitCode = 1 })

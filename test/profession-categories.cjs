const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const mongoose = require('mongoose')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const babel = require('next/dist/compiled/babel/core')

const source = fs.readFileSync('utility/professions.js', 'utf8')
const context = vm.createContext({})
vm.runInContext(source.replace(/export /g, '') + '\nthis.api = { professionCategories, professionCategoryValues, getProfessionCategory, professionCategoryLabel, professionCategoryFilter, validateProfessionCategory }', context)
const api = context.api
assert.equal(api.professionCategories.length, 10)
assert.equal(new Set(api.professionCategoryValues).size, 10)
assert.equal(api.getProfessionCategory({ profession: 'Student' }), 'student')
assert.equal(api.getProfessionCategory({ profession: 'Teacher' }), '')
assert.equal(api.getProfessionCategory({ profession: 'Teacher', professionCategory: 'government' }), 'government')
assert.throws(() => api.validateProfessionCategory('Teacher'))
assert.throws(() => api.validateProfessionCategory(null))
assert.equal(api.professionCategoryLabel('private', 'bn'), 'বেসরকারি চাকরি')
const filter = api.professionCategoryFilter(['government', 'private'])
assert.equal(filter.$or[0].professionCategory.$in.length, 2)
assert.ok(filter.$or[1].profession.$in.includes('Govt. Service Holder'))
assert.ok(!filter.$or[1].profession.$in.includes('Teacher'))
assert.deepEqual(Array.from(filter.$or[1].professionCategory.$in), [null, ''])

function loadModel (name) {
  const text = fs.readFileSync(`database/model/${name}.js`, 'utf8')
    .replace(/^import .*\n/gm, '').replace(new RegExp(`export default ${name}`), `this.Model = ${name}`)
  const sandbox = vm.createContext({ mongoose, professionCategoryValues: api.professionCategoryValues })
  vm.runInContext(text, sandbox)
  return sandbox.Model
}
const User = loadModel('User')
const user = new User({ name: 'Test', professionCategory: 'private', profession: 'Software engineer' })
assert.equal(user.validateSync(), undefined)
assert.equal(user.toObject().professionCategory, 'private')
user.professionCategory = 'invalid'
assert.ok(user.validateSync().errors.professionCategory)
const Expectation = loadModel('Expectation')
const expectation = new Expectation({ user: new mongoose.Types.ObjectId(), professionCategories: ['private', 'government'], professionDetails: 'Teacher' })
assert.equal(expectation.validateSync(), undefined)
assert.equal(expectation.toObject().professionCategories.length, 2)
expectation.professionCategories = ['invalid']
assert.ok(expectation.validateSync())

const Education = loadModel('Education')
const educationRecord = new Education({ user: new mongoose.Types.ObjectId(), education: 'Bachelors', studyStatus: 'in_progress', subject: 'Computer Science' })
assert.equal(educationRecord.validateSync(), undefined)
assert.equal(educationRecord.toObject().studyStatus, 'in_progress')
educationRecord.studyStatus = 'unknown'
assert.ok(educationRecord.validateSync())
const legacyEducation = new Education({ user: new mongoose.Types.ObjectId(), ssc: 'Legacy school details' })
assert.equal(legacyEducation.validateSync(), undefined)

const compiled = babel.transformSync(fs.readFileSync('components/Profile/Update/ProfessionFields.jsx', 'utf8'), {
  filename: 'ProfessionFields.jsx', presets: ['next/babel'], babelrc: false, configFile: false,
  caller: { name: 'test', supportsStaticESM: false }
}).code
const moduleObject = { exports: {} }
vm.runInNewContext(compiled, {
  exports: moduleObject.exports,
  module: moduleObject,
  require: name => name === '@/utility/professions' ? api
    : name.endsWith('.css') ? {} : require(name)
})
const Fields = moduleObject.exports.default
for (const locale of ['bn', 'en-US']) {
  let updated
  const props = { value: { profession: 'Teacher' }, onChange: value => { updated = value }, ln: locale, id: 'test-profession' }
  const html = renderToStaticMarkup(React.createElement(Fields, props))
  assert.equal((html.match(/<option /g) || []).length, 11)
  assert.ok(html.includes('Teacher'))
  assert.ok(html.includes('test-profession-category'))
  const tree = Fields(props)
  const select = tree.props.children[0].props.children[1]
  select.props.onChange({ target: { value: 'private' } })
  assert.equal(updated.professionCategory, 'private')
  assert.equal(updated.profession, 'Teacher')
}
console.log('Passed profession categories, legacy handling, filter fallback, model validation, and Bengali/English form rendering and selection.')

async function verifyEducationSave () {
  let userUpdate
  let educationUpdate
  const sandbox = vm.createContext({
    db: { connect: async () => {} },
    validateProfessionCategory: api.validateProfessionCategory,
    User: { db: { transaction: async callback => callback('session') }, updateOne: async (query, changes, options) => {
      assert.equal(options.session, 'session')
      userUpdate = changes.$set
      return { matchedCount: 1 }
    } },
    Education: { findOneAndUpdate: async (query, changes, options) => {
      assert.equal(options.session, 'session')
      educationUpdate = { query, changes: changes.$set, options }
      return { toObject: () => ({ ...changes.$set, user: query.user }) }
    } }
  })
  const text = fs.readFileSync('database/repository/education-repository.js', 'utf8')
    .replace(/^import .*\n/gm, '').replace('export default EducationRepository', 'this.Repository = EducationRepository')
  vm.runInContext(text, sandbox)
  const repository = new sandbox.Repository()
  const result = await repository.UpdateEducation('user-id', {
    profession: 'Teacher', professionCategory: 'government', education: 'Bachelors'
  })
  assert.equal(userUpdate.professionCategory, 'government')
  assert.equal(userUpdate.profession, 'Teacher')
  assert.equal(userUpdate.education, 'Bachelors')
  assert.equal(educationUpdate.changes.professionCategory, undefined)
  assert.equal(educationUpdate.changes.profession, undefined)
  assert.equal(educationUpdate.options.upsert, true)
  assert.equal(result.professionCategory, 'government')
  await assert.rejects(repository.UpdateEducation('user-id', { professionCategory: 'invalid' }))
  console.log('Passed education editor saving the canonical occupation and category, including missing legacy education sections.')
}
verifyEducationSave().catch(error => { console.error(error); process.exitCode = 1 })

async function verifySearchForwarding () {
  let requestedUrl
  const sandbox = vm.createContext({
    URLSearchParams,
    BASE_URL: 'https://example.test',
    divisions: {},
    axios: { get: async url => { requestedUrl = url; return { data: { users: [] } } } }
  })
  const text = fs.readFileSync('pages/profile/index.js', 'utf8')
  const start = text.indexOf('export async function getServerSideProps')
  const end = text.indexOf('export default Profile', start)
  vm.runInContext(text.slice(start, end).replace('export async', 'async'), sandbox)
  await sandbox.getServerSideProps({ query: { professionCategories: 'government,private' } })
  assert.equal(new URL(requestedUrl).searchParams.get('professionCategories'), 'government,private')
  console.log('Passed category filters forwarded from the profile results page to the API.')
}
verifySearchForwarding().catch(error => { console.error(error); process.exitCode = 1 })

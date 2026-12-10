const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

async function run () {
  let calls = 0, closes = 0, fail = false
  const mongoose = {
    connection: { readyState: 0 },
    async connect () {
      calls++
      await new Promise(resolve => setTimeout(resolve, 5))
      if (fail) throw new Error('Unavailable')
      mongoose.connection.readyState = 1
      return mongoose
    },
    async disconnect () { closes++ }
  }
  const source = fs.readFileSync('database/connection.js', 'utf8').replace(/^import .*$/gm, '').replace('export default db', 'module.exports = db')
  const context = { mongoose, MONGODB_URI: 'test-only', module: { exports: {} } }
  vm.runInNewContext(source, context)
  const db = context.module.exports
  await Promise.all(Array.from({ length: 20 }, () => db.connect()))
  assert.equal(calls, 1, 'Concurrent requests must share one connection attempt')
  await db.disconnect()
  await db.connect()
  assert.equal(calls, 1)
  assert.equal(closes, 0, 'Request cleanup must not close another request’s connection')
  mongoose.connection.readyState = 0
  fail = true
  await assert.rejects(db.connect())
  fail = false
  await db.connect()
  assert.equal(calls, 3, 'A failed attempt must allow a later retry')
  console.log('Database pool tests passed: concurrency, reuse, request cleanup and failure recovery.')
}
run().catch(error => { console.error(error); process.exitCode = 1 })

const mongoose = require('mongoose')
const { loadEnvConfig } = require('@next/env')

loadEnvConfig(process.cwd())

async function main () {
  const uri = process.env.MONGODB_URI || process.env.MONGODB_URI_PRODUCTION
  if (!uri) throw new Error('MONGODB_URI is not configured')
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  const users = mongoose.connection.collection('users')
  const proposals = mongoose.connection.collection('proposals')
  const ensure = async (collection, key) => {
    const existing = await collection.listIndexes().toArray()
    if (!existing.some(index => JSON.stringify(index.key) === JSON.stringify(key))) await collection.createIndex(key)
  }
  await Promise.all([
    ensure(users, { active: 1, createdAt: -1 }),
    ensure(users, { active: 1, gender: 1, createdAt: -1 }),
    ensure(users, { createdAt: -1 }),
    ensure(proposals, { sender: 1, updatedAt: -1 }),
    ensure(proposals, { reciever: 1, status: 1, updatedAt: -1 }),
    ensure(proposals, { sender: 1, reciever: 1, status: 1 })
  ])
  console.log('Member and proposal indexes are ready.')
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
}).finally(async () => {
  await mongoose.disconnect()
})

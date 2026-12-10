import mongoose from 'mongoose'
import { MONGODB_URI } from '@/config'
const connection = globalThis.__matchmakerMongo || (globalThis.__matchmakerMongo = { promise: null })

async function connect () {
  if (mongoose.connection.readyState === 1) return mongoose
  if (!connection.promise) {
    connection.promise = mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000
    }).finally(() => { connection.promise = null })
  }
  return connection.promise
}

async function disconnect () {
  // Compatibility for repository calls: keep the pool alive between requests.
}

function convertDocToObj (doc) {
  doc._id = doc._id.toString()
  doc.createdAt = doc.createdAt.toString()
  doc.updatedAt = doc.updatedAt.toString()
  return doc
}

const db = { connect, disconnect, convertDocToObj }
export default db

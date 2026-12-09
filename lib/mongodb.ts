import { MongoClient, Db, ObjectId } from 'mongodb'

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || 'symptombrief'

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

let clientPromise: Promise<MongoClient> | undefined
let indexPromise: Promise<void> | undefined

function getClientPromise(): Promise<MongoClient> {
  if (!uri) throw new Error('MONGODB_URI is not set')
  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = new MongoClient(uri).connect()
    }
    return global._mongoClientPromise
  }
  if (!clientPromise) clientPromise = new MongoClient(uri).connect()
  return clientPromise
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise()
  return client.db(dbName)
}

async function ensureIndexes() {
  if (!indexPromise) {
    indexPromise = (async () => {
      const db = await getDb()
      await Promise.all([
        db.collection('users').createIndex({ email: 1 }, { unique: true }),
        db.collection('logs').createIndex({ userId: 1, logDate: -1 }),
        db.collection('briefs').createIndex({ userId: 1, createdAt: -1 }),
        db.collection('waitlist').createIndex({ email: 1 }, { unique: true })
      ])
    })().catch(err => {
      indexPromise = undefined
      throw err
    })
  }
  return indexPromise
}

export async function db() {
  const database = await getDb()
  await ensureIndexes()
  return {
    users: database.collection('users'),
    logs: database.collection('logs'),
    briefs: database.collection('briefs'),
    waitlist: database.collection('waitlist')
  }
}

export function objectId(id: string | undefined | null): ObjectId | null {
  if (!id || !/^[a-fA-F0-9]{24}$/.test(id)) return null
  return new ObjectId(id)
}

export { ObjectId }

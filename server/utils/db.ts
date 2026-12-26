import { MongoClient, type Db, type Collection, ObjectId } from 'mongodb'
import type { ProductInput } from '#shared/schemas/product'
import type { Order } from '#shared/schemas/order'

/**
 * Serverless-safe MongoDB connection. The client (and its connection promise)
 * is cached on `globalThis` so a warm Netlify Function invocation reuses the
 * existing socket instead of opening a new one — critical for staying inside
 * Atlas's free-tier 500 connection cap under ad-driven traffic bursts.
 */

interface GlobalMongo {
  _mongoClientPromise?: Promise<MongoClient>
}

// Netlify cuts a page off if it stays silent for too long, so give up well before that.
const CONNECT_TIMEOUT_MS = 5_000
// After a failure, answer "unavailable" at once for this long, then try the database again.
const RETRY_AFTER_MS = 3_000
const g = globalThis as unknown as GlobalMongo

function getClientPromise(): Promise<MongoClient> {
  if (!g._mongoClientPromise) {
    const config = useRuntimeConfig()
    if (!config.mongodbUri) {
      throw createError({
        statusCode: 500,
        statusMessage: 'MONGODB_URI is not configured. Set it in .env (see .env.example).',
      })
    }
    const client = new MongoClient(config.mongodbUri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 30_000,
      serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS,
      connectTimeoutMS: CONNECT_TIMEOUT_MS,
    })
    const attempt = client.connect().catch((err: Error) => {
      console.error(`[db] Could not connect: ${err.name}: ${err.message}`)
      client.close().catch(() => {})
      // A failed attempt must not be remembered for good, or this server never recovers.
      setTimeout(() => {
        if (g._mongoClientPromise === attempt) g._mongoClientPromise = undefined
      }, RETRY_AFTER_MS)
      throw createError({ statusCode: 503, statusMessage: 'The shop is temporarily unavailable' })
    })
    g._mongoClientPromise = attempt
  }
  return g._mongoClientPromise
}

export async function getDb(): Promise<Db> {
  const config = useRuntimeConfig()
  const client = await getClientPromise()
  return client.db(config.mongodbDbName)
}

// ---- Typed document shapes (as stored — includes Mongo's _id) ----

export interface ProductDoc extends ProductInput {
  _id: ObjectId
  createdAt: Date
  updatedAt: Date
}

export interface OrderDoc extends Order {
  _id: ObjectId
}

export interface AdminDoc {
  _id: ObjectId
  email: string
  passwordHash: string
  role: 'owner' | 'staff'
  failedAttempts: number
  lockedUntil: Date | null
  lastLoginAt: Date | null
  createdAt: Date
}

export interface UserDoc {
  _id: ObjectId
  phoneNormalized: string
  phone: string
  name: string
  email?: string
  passwordHash: string
  addresses: Array<{
    label: string
    division: string
    district: string
    area: string
    address: string
    landmark?: string
  }>
  createdAt: Date
}

export interface CollectionDoc {
  _id: ObjectId
  slug: string
  name: string
  description: string
  heroImage?: string
  productIds: string[]
  sortOrder: number
}

export interface SettingsDoc {
  _id: 'singleton'
  [key: string]: unknown
}

export interface CounterDoc {
  _id: string
  seq: number
}

export async function getCollections() {
  const db = await getDb()
  return {
    products: db.collection('products') as Collection<Omit<ProductDoc, '_id'>>,
    orders: db.collection('orders') as Collection<Omit<OrderDoc, '_id'>>,
    admins: db.collection('admins') as Collection<Omit<AdminDoc, '_id'>>,
    users: db.collection('users') as Collection<Omit<UserDoc, '_id'>>,
    collections: db.collection('collections') as Collection<Omit<CollectionDoc, '_id'>>,
    settings: db.collection('settings') as Collection<SettingsDoc>,
    counters: db.collection('counters') as Collection<CounterDoc>,
  }
}

/**
 * Atomic sequence generator, starting at 1. Callers that want order numbers
 * like DC-1001 add their own offset (see server/utils/ids.ts) rather than
 * baking it in here, since $inc and $setOnInsert can't target the same field.
 */
export async function nextSequence(name: string): Promise<number> {
  const { counters } = await getCollections()
  const result = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' },
  )
  return result?.seq ?? 1
}

export { ObjectId }

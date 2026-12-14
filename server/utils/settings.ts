import { getCollections } from './db'
import { settingsSchema, type Settings } from '#shared/schemas/settings'

let cache: { value: Settings; expiresAt: number } | null = null
const TTL_MS = 60_000

const DEFAULTS: Settings = {
  storeName: 'Essence Decants',
  storePhone: '01700000000',
  messengerUrl: 'https://m.me/',
  whatsappUrl: '',
  announcementText: 'Cash on Delivery across Bangladesh',
  freeShippingThreshold: null,
  shippingTiers: [
    { label: 'Inside Dhaka', districts: ['Dhaka'], fee: 7000 },
  ],
  defaultShippingFee: 12000,
  minimumOrderValue: 0,
  seo: { title: 'Essence Decants', description: 'Authentic perfume decants, Cash on Delivery.' },
  maintenanceMode: false,
}

/** Loaded once per warm instance and cached for 60s — avoids hitting Atlas on every request. */
export async function getSettings(): Promise<Settings> {
  if (cache && cache.expiresAt > Date.now()) return cache.value

  const { settings } = await getCollections()
  const doc = await settings.findOne({ _id: 'singleton' })
  const value = doc ? settingsSchema.parse({ ...DEFAULTS, ...doc }) : DEFAULTS

  cache = { value, expiresAt: Date.now() + TTL_MS }
  return value
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const { settings } = await getCollections()
  const current = await getSettings()
  const next = settingsSchema.parse({ ...current, ...patch })
  await settings.updateOne({ _id: 'singleton' }, { $set: next }, { upsert: true })
  cache = { value: next, expiresAt: Date.now() + TTL_MS }
  return next
}

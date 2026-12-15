/**
 * Populates a demo catalog (with deliberately different variant/size sets
 * per product — the core requirement of this store) plus a bootstrap admin
 * account. Run with: npm run seed
 *
 * Reads MONGODB_URI / MONGODB_DB_NAME / SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 * from .env. Standalone script — does not go through Nuxt's runtime config,
 * so it talks to Mongo and hashes passwords directly.
 */
import 'dotenv/config'
import { MongoClient } from 'mongodb'
import { randomBytes, scrypt as scryptCb } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCb)

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const derived = (await scrypt(password, salt, 64)) as Buffer
  return `scrypt:${salt.toString('hex')}:${derived.toString('hex')}`
}

const URI = process.env.MONGODB_URI
const DB_NAME = process.env.MONGODB_DB_NAME || 'perfume_decants'

if (!URI) {
  console.error('MONGODB_URI is not set. Copy .env.example to .env and fill it in first.')
  process.exit(1)
}

// price in poisha (1 BDT = 100 poisha)
const taka = (n: number) => n * 100

// Checked before anything is touched: there is no way to change the admin password later.
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || ''
if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD === 'change-this-password') {
  console.error('Set SEED_ADMIN_PASSWORD in .env to your own password of at least 12 characters.')
  process.exit(1)
}

const products = [
  {
    slug: 'creed-aventus',
    name: 'Aventus',
    brand: 'Creed',
    concentration: 'EDP',
    gender: 'men',
    shortDescription: 'Smoky pineapple, birch, and ambergris — the modern icon.',
    description: 'A sophisticated, masculine scent with notes of pineapple, birch, musk and oakmoss.',
    notes: { top: ['Pineapple', 'Bergamot', 'Black Currant'], heart: ['Birch', 'Patchouli', 'Moroccan Jasmine'], base: ['Musk', 'Oakmoss', 'Ambergris', 'Vanilla'] },
    accords: ['smoky', 'fruity', 'woody'],
    longevity: 4, sillage: 4,
    variants: [
      { id: 'v1', sizeMl: 1, price: taka(350), compareAtPrice: null, stockUnits: 25, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 3, price: taka(950), compareAtPrice: taka(1100), stockUnits: 15, isAvailable: true, isDefault: true },
      { id: 'v3', sizeMl: 5, price: taka(1500), compareAtPrice: null, stockUnits: 8, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/aventus', url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800', alt: 'Creed Aventus' }],
    status: 'active', featured: true, tags: ['bestseller'], collectionSlugs: ['niche'], sortOrder: 1,
  },
  {
    slug: 'lattafa-khamrah',
    name: 'Khamrah',
    brand: 'Lattafa',
    concentration: 'EDP',
    gender: 'unisex',
    shortDescription: 'Warm date, cinnamon and vanilla gourmand.',
    description: 'A rich, oriental gourmand with dates, cinnamon, tonka bean and vanilla — a winter favorite.',
    notes: { top: ['Date', 'Cinnamon'], heart: ['Praline', 'Orchid'], base: ['Vanilla', 'Tonka Bean', 'Sandalwood'] },
    accords: ['gourmand', 'spicy', 'sweet'],
    longevity: 5, sillage: 4,
    // Deliberately only two sizes, different from Aventus — this is the core requirement.
    variants: [
      { id: 'v1', sizeMl: 2, price: taka(280), compareAtPrice: null, stockUnits: 30, isAvailable: true, isDefault: true },
      { id: 'v2', sizeMl: 4, price: taka(520), compareAtPrice: null, stockUnits: 20, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/khamrah', url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800', alt: 'Lattafa Khamrah' }],
    status: 'active', featured: true, tags: ['affordable', 'gourmand'], collectionSlugs: ['winter'], sortOrder: 2,
  },
  {
    slug: 'dior-sauvage-edp',
    name: 'Sauvage EDP',
    brand: 'Dior',
    concentration: 'EDP',
    gender: 'men',
    shortDescription: 'Fresh bergamot and ambroxan — the world\'s best-seller.',
    description: 'A radically fresh composition, raw and noble all at once, under the blazing sun of a wide open landscape.',
    notes: { top: ['Bergamot', 'Pepper'], heart: ['Sichuan Pepper', 'Lavender', 'Pink Pepper'], base: ['Ambroxan', 'Cedar', 'Labdanum'] },
    accords: ['fresh', 'spicy', 'ambery'],
    longevity: 4, sillage: 5,
    variants: [
      { id: 'v1', sizeMl: 1, price: taka(300), compareAtPrice: null, stockUnits: 40, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 3, price: taka(800), compareAtPrice: null, stockUnits: 25, isAvailable: true, isDefault: true },
      { id: 'v3', sizeMl: 5, price: taka(1250), compareAtPrice: null, stockUnits: 12, isAvailable: true, isDefault: false },
      { id: 'v4', sizeMl: 10, price: taka(2300), compareAtPrice: taka(2600), stockUnits: 5, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/sauvage', url: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800', alt: 'Dior Sauvage' }],
    status: 'active', featured: true, tags: ['bestseller', 'office-safe'], collectionSlugs: ['office-safe'], sortOrder: 3,
  },
  {
    slug: 'maison-margiela-jazz-club',
    name: 'Jazz Club',
    brand: 'Maison Margiela',
    concentration: 'EDT',
    gender: 'men',
    shortDescription: 'Rum, tobacco leaf and vetiver — a smoky speakeasy.',
    description: 'Replica Jazz Club evokes the smoky, masculine atmosphere of a 1920s jazz club.',
    notes: { top: ['Pink Pepper'], heart: ['Rum'], base: ['Tobacco Leaf', 'Vetiver', 'Vanilla'] },
    accords: ['smoky', 'boozy'],
    longevity: 3, sillage: 3,
    variants: [
      { id: 'v1', sizeMl: 3, price: taka(650), compareAtPrice: null, stockUnits: 10, isAvailable: true, isDefault: true },
      { id: 'v2', sizeMl: 5, price: taka(1000), compareAtPrice: null, stockUnits: 6, isAvailable: true, isDefault: false },
    ],
    stockMode: 'pool', bottleStockMl: 55,
    images: [{ publicId: 'demo/jazzclub', url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800', alt: 'Jazz Club' }],
    status: 'active', featured: false, tags: ['niche'], collectionSlugs: ['niche'], sortOrder: 4,
  },
  {
    slug: 'armaf-club-de-nuit-intense',
    name: 'Club de Nuit Intense Man',
    brand: 'Armaf',
    concentration: 'EDT',
    gender: 'men',
    shortDescription: 'The legendary budget twin of Creed Aventus.',
    description: 'A fresh, fruity-woody scent often compared to high-end designer fragrances at a fraction of the price.',
    notes: { top: ['Lemon', 'Pineapple', 'Blackcurrant', 'Apple'], heart: ['Birch', 'Jasmine', 'Rose'], base: ['Musk', 'Ambergris', 'Patchouli'] },
    accords: ['fresh', 'fruity', 'woody'],
    longevity: 4, sillage: 3,
    variants: [
      { id: 'v1', sizeMl: 1, price: taka(120), compareAtPrice: null, stockUnits: 50, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 3, price: taka(320), compareAtPrice: null, stockUnits: 35, isAvailable: true, isDefault: true },
      { id: 'v3', sizeMl: 5, price: taka(480), compareAtPrice: null, stockUnits: 20, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/cdn', url: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800', alt: 'Club de Nuit Intense' }],
    status: 'active', featured: true, tags: ['affordable', 'bestseller'], collectionSlugs: ['office-safe'], sortOrder: 5,
  },
  {
    slug: 'ysl-libre',
    name: 'Libre',
    brand: 'Yves Saint Laurent',
    concentration: 'EDP',
    gender: 'women',
    shortDescription: 'Lavender and orange blossom — freedom, bottled.',
    description: 'A couture floral fougère, with the sensuality of orange blossom and the freshness of lavender.',
    notes: { top: ['Mandarin', 'Lavender'], heart: ['Lavender Essence', 'Orange Blossom'], base: ['Musk', 'Vanilla', 'Ambergris'] },
    accords: ['floral', 'ambery'],
    longevity: 4, sillage: 4,
    variants: [
      { id: 'v1', sizeMl: 2, price: taka(380), compareAtPrice: null, stockUnits: 18, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 5, price: taka(850), compareAtPrice: null, stockUnits: 10, isAvailable: true, isDefault: true },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/libre', url: 'https://images.unsplash.com/photo-1600612253971-422e7f7faeb6?w=800', alt: 'YSL Libre' }],
    status: 'active', featured: false, tags: ['women'], collectionSlugs: [], sortOrder: 6,
  },
  {
    slug: 'parfums-de-marly-layton',
    name: 'Layton',
    brand: 'Parfums de Marly',
    concentration: 'EDP',
    gender: 'men',
    shortDescription: 'Apple, lavender and vanilla — effortlessly charming.',
    description: 'A fresh, aromatic fougère with sweet vanilla and spicy undertones. One of the most complimented scents around.',
    notes: { top: ['Apple', 'Bergamot', 'Lavender'], heart: ['Geranium', 'Violet'], base: ['Vanilla', 'Sandalwood', 'Cardamom'] },
    accords: ['sweet', 'fresh', 'ambery'],
    longevity: 5, sillage: 4,
    variants: [
      { id: 'v1', sizeMl: 1, price: taka(300), compareAtPrice: null, stockUnits: 22, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 3, price: taka(850), compareAtPrice: null, stockUnits: 14, isAvailable: true, isDefault: true },
      { id: 'v3', sizeMl: 5, price: taka(1350), compareAtPrice: null, stockUnits: 7, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/layton', url: 'https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=800', alt: 'Parfums de Marly Layton' }],
    status: 'active', featured: true, tags: ['niche', 'bestseller'], collectionSlugs: ['niche'], sortOrder: 7,
  },
  {
    slug: 'lattafa-asad',
    name: 'Asad',
    brand: 'Lattafa',
    concentration: 'EDP',
    gender: 'men',
    shortDescription: 'Oud, leather and spice — bold and long-lasting.',
    description: 'An intense oriental scent built around oud, leather and warm spice.',
    notes: { top: ['Saffron', 'Cardamom'], heart: ['Oud', 'Leather'], base: ['Amber', 'Musk'] },
    accords: ['oud', 'leather', 'spicy'],
    longevity: 5, sillage: 5,
    // Only one size on purpose — exercises the "single variant" edge case.
    variants: [
      { id: 'v1', sizeMl: 3, price: taka(380), compareAtPrice: null, stockUnits: 16, isAvailable: true, isDefault: true },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/asad', url: 'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?w=800', alt: 'Lattafa Asad' }],
    status: 'active', featured: false, tags: ['affordable', 'oud'], collectionSlugs: ['winter'], sortOrder: 8,
  },
  {
    slug: 'tom-ford-tobacco-vanille',
    name: 'Tobacco Vanille',
    brand: 'Tom Ford',
    concentration: 'Extrait',
    gender: 'unisex',
    shortDescription: 'Opulent tobacco leaf, vanilla, cocoa and spice.',
    description: 'A modern take on the fragrant tabac blends of old, mixed with rich spices and vanilla.',
    notes: { top: ['Tobacco Leaf', 'Spices'], heart: ['Tonka Bean', 'Vanilla', 'Cocoa'], base: ['Dried Fruits', 'Woody Notes'] },
    accords: ['gourmand', 'spicy', 'woody'],
    longevity: 5, sillage: 4,
    variants: [
      { id: 'v1', sizeMl: 2, price: taka(550), compareAtPrice: null, stockUnits: 12, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 5, price: taka(1250), compareAtPrice: taka(1400), stockUnits: 6, isAvailable: true, isDefault: true },
    ],
    stockMode: 'pool', bottleStockMl: 40,
    images: [{ publicId: 'demo/tobaccovanille', url: 'https://images.unsplash.com/photo-1622618991746-fe6004db3a47?w=800', alt: 'Tom Ford Tobacco Vanille' }],
    status: 'active', featured: true, tags: ['niche', 'winter'], collectionSlugs: ['niche', 'winter'], sortOrder: 9,
  },
  {
    slug: 'versace-eros',
    name: 'Eros',
    brand: 'Versace',
    concentration: 'EDT',
    gender: 'men',
    shortDescription: 'Mint, green apple and tonka bean.',
    description: 'A fresh, sensual and woody scent that embodies passion and vitality.',
    notes: { top: ['Mint', 'Green Apple', 'Lemon'], heart: ['Tonka Bean', 'Ambroxan', 'Geranium'], base: ['Vanilla', 'Cedar', 'Vetiver'] },
    accords: ['fresh', 'sweet'],
    longevity: 3, sillage: 3,
    variants: [
      { id: 'v1', sizeMl: 1, price: taka(150), compareAtPrice: null, stockUnits: 30, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 3, price: taka(400), compareAtPrice: null, stockUnits: 20, isAvailable: true, isDefault: true },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/eros', url: 'https://images.unsplash.com/photo-1610461888750-10bfc601b874?w=800', alt: 'Versace Eros' }],
    status: 'active', featured: false, tags: ['office-safe'], collectionSlugs: ['office-safe'], sortOrder: 10,
  },
  {
    slug: 'xerjoff-naxos',
    name: 'Naxos',
    brand: 'Xerjoff',
    concentration: 'EDP',
    gender: 'men',
    shortDescription: 'Honey, tobacco and lavender — luxurious and rich.',
    description: 'A warm, honeyed composition with tobacco and lavender over a base of tonka and cedar.',
    notes: { top: ['Lavender', 'Bergamot'], heart: ['Honey', 'Tobacco'], base: ['Tonka Bean', 'Cedar', 'Vanilla'] },
    accords: ['sweet', 'woody'],
    longevity: 5, sillage: 4,
    variants: [
      { id: 'v1', sizeMl: 2, price: taka(600), compareAtPrice: null, stockUnits: 9, isAvailable: true, isDefault: false },
      { id: 'v2', sizeMl: 5, price: taka(1400), compareAtPrice: null, stockUnits: 4, isAvailable: true, isDefault: true },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/naxos', url: 'https://images.unsplash.com/photo-1458538977777-0549b2370168?w=800', alt: 'Xerjoff Naxos' }],
    status: 'active', featured: false, tags: ['niche', 'luxury'], collectionSlugs: ['niche'], sortOrder: 11,
  },
  {
    slug: 'zara-tuscan-leather-inspired',
    name: 'Vibrant Leather',
    brand: 'Zara',
    concentration: 'EDT',
    gender: 'unisex',
    shortDescription: 'Saffron, leather and amber — bold on a budget.',
    description: 'An affordable daily leather scent with saffron and amber warmth.',
    notes: { top: ['Saffron'], heart: ['Leather', 'Jasmine'], base: ['Amber', 'Musk'] },
    accords: ['leather', 'spicy'],
    longevity: 3, sillage: 2,
    variants: [
      { id: 'v1', sizeMl: 2, price: taka(120), compareAtPrice: null, stockUnits: 40, isAvailable: true, isDefault: true },
      { id: 'v2', sizeMl: 4, price: taka(220), compareAtPrice: null, stockUnits: 25, isAvailable: true, isDefault: false },
    ],
    stockMode: 'units', bottleStockMl: null,
    images: [{ publicId: 'demo/vibrantleather', url: 'https://images.unsplash.com/photo-1557170334-a9632e77c6e4?w=800', alt: 'Zara Vibrant Leather' }],
    status: 'active', featured: false, tags: ['affordable'], collectionSlugs: [], sortOrder: 12,
  },
]

const collections = [
  { slug: 'niche', name: 'Niche', description: 'Rare and distinctive houses beyond the mainstream.', productIds: [], sortOrder: 1 },
  { slug: 'office-safe', name: 'Office Safe', description: 'Clean, professional scents that never overwhelm a room.', productIds: [], sortOrder: 2 },
  { slug: 'winter', name: 'Winter Heavy Hitters', description: 'Warm, spicy and gourmand scents built for cold weather.', productIds: [], sortOrder: 3 },
]

async function main() {
  const client = new MongoClient(URI!)
  await client.connect()
  const db = client.db(DB_NAME)
  console.log(`Connected to ${DB_NAME}`)

  const productsCol = db.collection('products')
  const collectionsCol = db.collection('collections')
  const adminsCol = db.collection('admins')
  const settingsCol = db.collection('settings')

  await productsCol.deleteMany({})
  const now = new Date()
  const inserted = await productsCol.insertMany(
    products.map((p) => ({ ...p, createdAt: now, updatedAt: now })) as any,
  )
  console.log(`Inserted ${inserted.insertedCount} products`)

  await collectionsCol.deleteMany({})
  await collectionsCol.insertMany(collections as any)
  console.log(`Inserted ${collections.length} collections`)

  await settingsCol.updateOne(
    { _id: 'singleton' as any },
    {
      $set: {
        storeName: process.env.NUXT_PUBLIC_STORE_NAME || 'Essence Decants',
        storePhone: process.env.NUXT_PUBLIC_STORE_PHONE || '01700000000',
        messengerUrl: process.env.NUXT_PUBLIC_MESSENGER_URL || 'https://m.me/',
        whatsappUrl: process.env.NUXT_PUBLIC_WHATSAPP_URL || '',
        announcementText: 'Cash on Delivery across Bangladesh · Call to confirm before shipping',
        freeShippingThreshold: taka(1500),
        shippingTiers: [{ label: 'Inside Dhaka', districts: ['Dhaka'], fee: taka(70) }],
        defaultShippingFee: taka(130),
        minimumOrderValue: 0,
        seo: { title: 'Essence Decants', description: 'Authentic perfume decants, Cash on Delivery across Bangladesh.' },
        maintenanceMode: false,
      },
    },
    { upsert: true },
  )
  console.log('Settings initialized')

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase()
  const existingAdmin = await adminsCol.findOne({ email: adminEmail })
  if (!existingAdmin) {
    await adminsCol.insertOne({
      email: adminEmail,
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: 'owner',
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: null,
      createdAt: now,
    })
    console.log(`Bootstrap admin created: ${adminEmail}`)
  } else {
    console.log(`Admin ${adminEmail} already exists — left untouched.`)
  }

  await client.close()
  console.log('Seed complete.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

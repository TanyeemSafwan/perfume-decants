/**
 * Public catalog listing. Supports the filters /perfumes and /order need:
 * search, brand, gender, concentration, accord, price range, featured,
 * collection, and sort. Always scoped to status: active.
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const { products } = await getCollections()

  const filter: Record<string, unknown> = { status: 'active' }

  if (q.search && typeof q.search === 'string') {
    // Every word must appear in the name or brand. Escaped, so symbols are searched for literally.
    const words = q.search.slice(0, 60).trim().split(/\s+/).filter(Boolean)
    filter.$and = words.map((word) => {
      const match = { $regex: word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
      return { $or: [{ name: match }, { brand: match }] }
    })
    if (!words.length) delete filter.$and
  }
  if (q.brand) filter.brand = Array.isArray(q.brand) ? { $in: q.brand } : q.brand
  if (q.gender) filter.gender = q.gender
  if (q.concentration) filter.concentration = q.concentration
  if (q.accord) filter.accords = q.accord
  if (q.collection) filter.collectionSlugs = q.collection
  if (q.featured === 'true') filter.featured = true

  let sort: Record<string, 1 | -1> = { sortOrder: 1, _id: -1 }
  if (q.sort === 'newest') sort = { _id: -1 }
  if (q.sort === 'priceAsc') sort = { 'variants.0.price': 1 }
  if (q.sort === 'priceDesc') sort = { 'variants.0.price': -1 }

  const page = Math.max(1, Number(q.page) || 1)
  const pageSize = Math.min(60, Math.max(1, Number(q.pageSize) || 24))

  const [docs, total] = await Promise.all([
    products.find(filter).sort(sort).skip((page - 1) * pageSize).limit(pageSize).toArray(),
    products.countDocuments(filter),
  ])

  return {
    items: docs.map((d) => serializeProduct(d as any)),
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  }
})

/**
 * Lean listing for the /order quick-order picker: active products only,
 * sorted for browsing, with just the fields that page's row needs. Kept as
 * its own endpoint rather than overloading index.get.ts because the quick
 * page's performance budget is the tightest in the app (it's the ad
 * landing page) and this response is deliberately smaller.
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const { products } = await getCollections()

  const filter: Record<string, unknown> = { status: 'active' }
  if (q.search && typeof q.search === 'string') {
    filter.$text = { $search: q.search }
  }
  if (q.brand) filter.brand = q.brand

  const docs = await products
    .find(filter)
    .sort({ featured: -1, sortOrder: 1, _id: -1 })
    .project({
      slug: 1,
      name: 1,
      brand: 1,
      concentration: 1,
      variants: 1,
      images: { $slice: 1 },
      notes: 1,
      shortDescription: 1,
    })
    .limit(300)
    .toArray()

  return {
    items: docs.map((d: any) => ({
      id: String(d._id),
      slug: d.slug,
      name: d.name,
      brand: d.brand,
      concentration: d.concentration,
      variants: d.variants.filter((v: any) => v.isAvailable),
      image: d.images[0] || null,
      notes: d.notes,
      shortDescription: d.shortDescription,
    })),
  }
})

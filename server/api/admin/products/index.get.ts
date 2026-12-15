export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const q = getQuery(event)
  const { products } = await getCollections()

  const filter: Record<string, unknown> = {}
  if (q.status) filter.status = q.status
  if (q.search && typeof q.search === 'string') {
    filter.$or = [
      { name: { $regex: q.search, $options: 'i' } },
      { brand: { $regex: q.search, $options: 'i' } },
    ]
  }

  const docs = await products.find(filter).sort({ sortOrder: 1, _id: -1 }).toArray()
  return {
    items: docs.map((d: any) => ({
      id: String(d._id),
      ...serializeProduct(d),
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    })),
  }
})

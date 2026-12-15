export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const { products } = await getCollections()

  const doc = await products.findOne({ _id: new ObjectId(id) })
  if (!doc) throw createError({ statusCode: 404, statusMessage: 'Product not found' })

  const { _id, createdAt, updatedAt, ...rest } = doc as any
  const now = new Date()
  let slug = `${rest.slug}-copy`
  let n = 2
  while (await products.findOne({ slug })) {
    slug = `${rest.slug}-copy-${n}`
    n++
  }

  const result = await products.insertOne({
    ...rest,
    slug,
    name: `${rest.name} (Copy)`,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  })

  return { id: String(result.insertedId) }
})

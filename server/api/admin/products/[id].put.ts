import { productUpdateSchema } from '#shared/schemas/product'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const body = await readValidatedBody(event, productUpdateSchema.parse)
  const { products } = await getCollections()

  if (body.slug) {
    const conflict = await products.findOne({ slug: body.slug, _id: { $ne: new ObjectId(id) } })
    if (conflict) throw createError({ statusCode: 409, statusMessage: 'Another product already uses this slug.' })
  }

  const result = await products.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...body, updatedAt: new Date() } },
  )
  if (result.matchedCount === 0) throw createError({ statusCode: 404, statusMessage: 'Product not found' })

  return { ok: true }
})

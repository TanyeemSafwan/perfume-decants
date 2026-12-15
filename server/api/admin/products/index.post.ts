import { productSchema } from '#shared/schemas/product'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, productSchema.parse)
  const { products } = await getCollections()

  const existing = await products.findOne({ slug: body.slug })
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'A product with this slug already exists.' })
  }

  const now = new Date()
  const result = await products.insertOne({ ...body, createdAt: now, updatedAt: now } as any)
  return { id: String(result.insertedId) }
})

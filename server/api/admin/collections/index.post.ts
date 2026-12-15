import { collectionSchema } from '#shared/schemas/collection'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, collectionSchema.parse)
  const { collections } = await getCollections()

  const existing = await collections.findOne({ slug: body.slug })
  if (existing) throw createError({ statusCode: 409, statusMessage: 'Slug already in use' })

  const result = await collections.insertOne(body as any)
  return { id: String(result.insertedId) }
})

import { collectionSchema } from '#shared/schemas/collection'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const body = await readValidatedBody(event, collectionSchema.partial().parse)
  const { collections } = await getCollections()

  await collections.updateOne({ _id: new ObjectId(id) }, { $set: body })
  return { ok: true }
})

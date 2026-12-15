export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const { products } = await getCollections()

  const doc = await products.findOne({ _id: new ObjectId(id) })
  if (!doc) throw createError({ statusCode: 404, statusMessage: 'Product not found' })

  return { id: String(doc._id), ...serializeProduct(doc as any), createdAt: doc.createdAt, updatedAt: doc.updatedAt }
})

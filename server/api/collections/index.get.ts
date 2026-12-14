export default defineEventHandler(async () => {
  const { collections } = await getCollections()
  const docs = await collections.find({}).sort({ sortOrder: 1 }).toArray()
  return { items: docs.map((d) => serializeCollection(d as any)) }
})

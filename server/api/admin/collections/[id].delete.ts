export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const { collections } = await getCollections()
  await collections.deleteOne({ _id: new ObjectId(id) })
  return { ok: true }
})

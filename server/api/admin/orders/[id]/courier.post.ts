import { assignCourierSchema } from '#shared/schemas/order'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const body = await readValidatedBody(event, assignCourierSchema.parse)
  const { orders } = await getCollections()

  await orders.updateOne(
    { _id: new ObjectId(id) },
    { $set: { courier: body, updatedAt: new Date() } },
  )
  return { ok: true }
})

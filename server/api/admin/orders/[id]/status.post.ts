import { updateOrderStatusSchema } from '#shared/schemas/order'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const body = await readValidatedBody(event, updateOrderStatusSchema.parse)
  const session = await adminSession(event)
  const { orders } = await getCollections()

  const result = await orders.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: { status: body.status, updatedAt: new Date() },
      $push: {
        statusHistory: {
          status: body.status,
          note: body.note,
          at: new Date(),
          by: session.data.email || 'admin',
        },
      },
    },
  )

  if (result.matchedCount === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }
  return { ok: true }
})

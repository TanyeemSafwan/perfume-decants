import { z } from 'zod'
import { orderStatusEnum } from '#shared/schemas/order'

const bodySchema = z.object({
  ids: z.array(z.string()).min(1).max(200),
  status: orderStatusEnum,
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)
  const session = await adminSession(event)
  const { orders } = await getCollections()

  const objectIds = body.ids.map((id) => new ObjectId(id))
  const now = new Date()

  const result = await orders.updateMany(
    { _id: { $in: objectIds } },
    {
      $set: { status: body.status, updatedAt: now },
      $push: {
        statusHistory: {
          status: body.status,
          at: now,
          by: session.data.email || 'admin',
        },
      },
    },
  )

  return { ok: true, modified: result.modifiedCount }
})

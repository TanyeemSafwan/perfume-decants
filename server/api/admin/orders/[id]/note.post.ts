import { z } from 'zod'

const bodySchema = z.object({ note: z.string().max(1000) })

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const body = await readValidatedBody(event, bodySchema.parse)
  const { orders } = await getCollections()

  await orders.updateOne(
    { _id: new ObjectId(id) },
    { $set: { adminNote: body.note, updatedAt: new Date() } },
  )
  return { ok: true }
})

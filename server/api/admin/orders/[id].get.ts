export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const { orders } = await getCollections()

  let doc
  try {
    doc = await orders.findOne({ _id: new ObjectId(id) })
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }
  if (!doc) throw createError({ statusCode: 404, statusMessage: 'Order not found' })

  const otherOrders = await orders
    .find({ 'customer.phoneNormalized': doc.customer.phoneNormalized, _id: { $ne: doc._id } })
    .sort({ createdAt: -1 })
    .project({ orderNumber: 1, status: 1, total: 1, createdAt: 1 })
    .toArray()

  return {
    order: serializeOrderAdmin(doc as any),
    customerOtherOrders: otherOrders.map((o: any) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      status: o.status,
      total: o.total,
      createdAt: o.createdAt,
    })),
  }
})

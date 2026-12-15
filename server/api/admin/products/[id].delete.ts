export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')!
  const { products, orders } = await getCollections()

  const usedInOrders = await orders.countDocuments({ 'items.productId': id })
  if (usedInOrders > 0) {
    // Never hard-delete a product that has orders against it — archive instead
    // so historical orders keep resolving to a real product record.
    await products.updateOne({ _id: new ObjectId(id) }, { $set: { status: 'archived', updatedAt: new Date() } })
    return { ok: true, archived: true }
  }

  await products.deleteOne({ _id: new ObjectId(id) })
  return { ok: true, archived: false }
})

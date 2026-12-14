export default defineEventHandler(async (event) => {
  const session = await customerSession(event)
  if (!session.data.phone) {
    throw createError({ statusCode: 401, statusMessage: 'Please log in' })
  }

  const { orders } = await getCollections()
  const docs = await orders
    .find({ 'customer.phoneNormalized': session.data.phone })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()

  return { items: docs.map((d) => serializeOrderPublicTracking(d as any)) }
})

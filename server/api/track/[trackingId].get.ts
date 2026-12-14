export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'track-lookup', 20, 60 * 1000) // 20 lookups / min / IP

  const trackingId = getRouterParam(event, 'trackingId')?.toUpperCase().trim()
  if (!trackingId) {
    throw createError({ statusCode: 400, statusMessage: 'Tracking ID required' })
  }

  const { orders } = await getCollections()
  const doc = await orders.findOne({ trackingId })

  if (!doc) {
    throw createError({ statusCode: 404, statusMessage: 'No order found with that tracking ID' })
  }

  // Restricted view only — never the address or phone. See serialize.ts.
  return serializeOrderPublicTracking(doc as any)
})

import { randomUUID } from 'node:crypto'
import { createOrderSchema } from '#shared/schemas/order'
import { normalizeBdPhone } from '#shared/utils/phone'
import { OrderValidationError, priceOrder, decrementStock } from '~~/server/utils/pricing'

/**
 * The single order-creation endpoint. Both the full checkout and the
 * standalone /order quick page post here with the same schema, and both get
 * the same guarantee: every price is recomputed server-side from the
 * database, never trusted from the client.
 */
export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'create-order', 8, 10 * 60 * 1000) // 8 orders / 10 min / IP

  const started = Date.now()
  const body = await readValidatedBody(event, createOrderSchema.parse)

  // Honeypot: a real visitor never fills a field named "website" that isn't shown.
  if (body.website) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid submission' })
  }
  // Minimum human fill time — bots submit instantly.
  if (body.formRenderedAt && started - body.formRenderedAt < 2500) {
    throw createError({ statusCode: 400, statusMessage: 'Please try again' })
  }

  let priced
  try {
    priced = await priceOrder(body.items, body.shipping)
  } catch (err) {
    if (err instanceof OrderValidationError) {
      throw createError({ statusCode: 422, statusMessage: err.message })
    }
    throw err
  }

  const phoneNormalized = normalizeBdPhone(body.customer.phone)

  // Lightweight duplicate-submission guard: same phone + same total in the last 2 minutes.
  const { orders } = await getCollections()
  const recentDuplicate = await orders.findOne({
    'customer.phoneNormalized': phoneNormalized,
    total: priced.total,
    createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) },
  })
  if (recentDuplicate) {
    return {
      orderNumber: recentDuplicate.orderNumber,
      trackingId: recentDuplicate.trackingId,
      total: recentDuplicate.total,
      duplicate: true,
    }
  }

  const [orderNumber, trackingId] = await Promise.all([
    generateOrderNumber(),
    Promise.resolve(generateTrackingId()),
  ])

  const now = new Date()
  const orderDoc = {
    orderNumber,
    trackingId,
    customer: {
      name: body.customer.name,
      phone: body.customer.phone,
      phoneNormalized,
      email: body.customer.email || undefined,
    },
    channel: body.channel,
    shipping: body.shipping,
    items: priced.items,
    subtotal: priced.subtotal,
    shippingFee: priced.shippingFee,
    discount: priced.discount,
    total: priced.total,
    paymentMethod: 'cod' as const,
    paymentStatus: 'unpaid' as const,
    status: 'pending' as const,
    statusHistory: [{ status: 'pending' as const, at: now, by: 'customer' }],
    attribution: body.attribution,
    createdAt: now,
    updatedAt: now,
  }

  await orders.insertOne(orderDoc as any)
  await decrementStock(priced.items)

  const eventId = randomUUID()
  await sendMetaCapiEvent({
    event,
    eventName: 'Purchase',
    eventId,
    sourceUrl: getRequestHeader(event, 'referer') || '',
    email: body.customer.email || undefined,
    phone: body.customer.phone,
    value: priced.total / 100,
    currency: 'BDT',
    contentIds: priced.items.map((i) => i.productId),
  })

  return {
    orderNumber,
    trackingId,
    total: priced.total,
    subtotal: priced.subtotal,
    shippingFee: priced.shippingFee,
    metaEventId: eventId,
    duplicate: false,
  }
})

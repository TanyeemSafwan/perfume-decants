import type { OrderFilters } from '#shared/schemas/order-filters'

/** Builds the Mongo $match stage shared by the admin orders list and CSV export. */
export function buildOrderMatch(filters: OrderFilters): Record<string, any> {
  const match: Record<string, any> = {}

  if (filters.q) {
    const q = filters.q.trim()
    const digitsOnly = q.replace(/\D/g, '')
    const or: any[] = [
      { orderNumber: { $regex: escapeRegex(q), $options: 'i' } },
      { trackingId: { $regex: escapeRegex(q), $options: 'i' } },
      { 'customer.name': { $regex: escapeRegex(q), $options: 'i' } },
      { 'customer.email': { $regex: escapeRegex(q), $options: 'i' } },
      { 'shipping.address': { $regex: escapeRegex(q), $options: 'i' } },
      { 'shipping.area': { $regex: escapeRegex(q), $options: 'i' } },
    ]
    if (digitsOnly.length >= 3) {
      or.push({ 'customer.phoneNormalized': { $regex: escapeRegex(digitsOnly) } })
    }
    match.$or = or
  }

  if (filters.status?.length) match.status = { $in: filters.status }
  if (filters.paymentStatus?.length) match.paymentStatus = { $in: filters.paymentStatus }
  if (filters.channel) match.channel = filters.channel
  if (filters.division) match['shipping.division'] = filters.division
  if (filters.district) match['shipping.district'] = filters.district
  if (filters.productId) match['items.productId'] = filters.productId
  if (filters.brand) match['items.brand'] = filters.brand
  if (filters.sizeMl) match['items.sizeMl'] = filters.sizeMl
  if (filters.utmCampaign) match['attribution.utmCampaign'] = filters.utmCampaign
  if (filters.fromFacebook) match['attribution.fbclid'] = { $exists: true, $ne: '' }

  if (filters.courier === 'none') match['courier.consignmentId'] = { $exists: false }
  else if (filters.courier) match['courier.name'] = filters.courier

  if (filters.minTotal !== undefined || filters.maxTotal !== undefined) {
    match.total = {}
    if (filters.minTotal !== undefined) match.total.$gte = filters.minTotal
    if (filters.maxTotal !== undefined) match.total.$lte = filters.maxTotal
  }

  if (filters.dateFrom || filters.dateTo) {
    match.createdAt = {}
    if (filters.dateFrom === 'today') {
      const start = new Date(); start.setHours(0, 0, 0, 0)
      match.createdAt.$gte = start
    } else if (filters.dateFrom) {
      match.createdAt.$gte = new Date(filters.dateFrom)
    }
    if (filters.dateTo) {
      const end = new Date(filters.dateTo); end.setHours(23, 59, 59, 999)
      match.createdAt.$lte = end
    }
  }

  if (filters.flag === 'hasNote') match.adminNote = { $exists: true, $ne: '' }
  if (filters.flag === 'stale') {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
    match.updatedAt = { $lte: cutoff }
    match.status = { $nin: ['delivered', 'cancelled', 'returned'], ...(match.status || {}) }
  }

  return match
}

export function orderSortStage(filters: OrderFilters): Record<string, 1 | -1> {
  if (filters.sort === 'oldest') return { createdAt: 1 }
  if (filters.sort === 'highest') return { total: -1 }
  if (filters.sort === 'lowest') return { total: 1 }
  if (filters.sort === 'needsAttention') return { status: 1, createdAt: 1 }
  return { createdAt: -1 }
}

export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

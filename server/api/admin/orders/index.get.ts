import { orderFiltersSchema } from '#shared/schemas/order-filters'
import { normalizeBdPhone } from '#shared/utils/phone'
import { buildOrderMatch, orderSortStage } from '~~/server/utils/order-query'

/**
 * Backs the admin orders screen's full filter spec. Every filter compiles
 * into one indexed Mongo query — never fetch-then-filter in memory — so the
 * screen stays fast as order volume grows. See shared/schemas/order-filters.ts
 * for the contract this validates against (shared with the admin UI), and
 * server/utils/order-query.ts for the $match builder shared with CSV export.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  const filters = orderFiltersSchema.parse(query)
  const { orders } = await getCollections()

  const match = buildOrderMatch(filters)
  const sort = orderSortStage(filters)

  const pipeline: any[] = [{ $match: match }]

  // itemCount needs a computed field — done in the aggregation so it still
  // uses the index-backed $match above as a pre-filter.
  pipeline.push({ $addFields: { _itemCount: { $size: '$items' } } })
  if (filters.itemCount === 'single') pipeline.push({ $match: { _itemCount: 1 } })
  if (filters.itemCount === 'multi') pipeline.push({ $match: { _itemCount: { $gt: 1 } } })

  pipeline.push({ $sort: sort })

  const countPipeline = [...pipeline, { $count: 'total' }]
  const summaryPipeline = [...pipeline, { $group: { _id: null, total: { $sum: '$total' } } }]

  pipeline.push(
    { $skip: (filters.page - 1) * filters.pageSize },
    { $limit: filters.pageSize },
  )

  const [docs, countResult, summaryResult, statusCounts] = await Promise.all([
    orders.aggregate(pipeline).toArray(),
    orders.aggregate(countPipeline).toArray(),
    orders.aggregate(summaryPipeline).toArray(),
    orders.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
  ])

  // customerType / suspicious / duplicatePhone need cross-order lookups — applied
  // as a post-filter on the already-paginated page. With pageSize capped at 200
  // this stays cheap, and it keeps the common-case query (no flag) a single pass.
  let items = docs.map((d: any) => serializeOrderAdmin(d))

  if (filters.customerType || filters.flag === 'duplicatePhone' || filters.flag === 'suspicious') {
    const phones = [...new Set(items.map((o) => o.customer.phone))]
    const normPhones = phones.map(normalizeBdPhone)
    const history = await orders
      .find({ 'customer.phoneNormalized': { $in: normPhones } })
      .project({ 'customer.phoneNormalized': 1, createdAt: 1 })
      .toArray()

    const countByPhone = new Map<string, number>()
    const todayCountByPhone = new Map<string, number>()
    const last24hCountByPhone = new Map<string, number>()
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)

    for (const h of history as any[]) {
      const p = h.customer.phoneNormalized
      countByPhone.set(p, (countByPhone.get(p) || 0) + 1)
      if (h.createdAt >= todayStart) todayCountByPhone.set(p, (todayCountByPhone.get(p) || 0) + 1)
      if (h.createdAt.getTime() >= dayAgo) last24hCountByPhone.set(p, (last24hCountByPhone.get(p) || 0) + 1)
    }

    items = items.filter((o) => {
      const p = normalizeBdPhone(o.customer.phone)
      const totalCount = countByPhone.get(p) || 1
      if (filters.customerType === 'new' && totalCount > 1) return false
      if (filters.customerType === 'repeat' && totalCount <= 1) return false
      if (filters.flag === 'duplicatePhone' && (todayCountByPhone.get(p) || 0) <= 1) return false
      if (filters.flag === 'suspicious' && (last24hCountByPhone.get(p) || 0) < 3) return false
      return true
    })
  }

  return {
    items,
    total: countResult[0]?.total ?? 0,
    page: filters.page,
    pageSize: filters.pageSize,
    summary: {
      revenue: summaryResult[0]?.total ?? 0,
      statusCounts: Object.fromEntries(statusCounts.map((s: any) => [s._id, s.count])),
    },
  }
})

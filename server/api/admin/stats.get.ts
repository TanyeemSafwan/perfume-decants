export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { orders, products } = await getCollections()

  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [todayAgg, weekAgg, statusCounts, lowStock, topProducts, channelAgg] = await Promise.all([
    orders.aggregate([
      { $match: { createdAt: { $gte: todayStart } } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } },
    ]).toArray(),
    orders.aggregate([
      { $match: { createdAt: { $gte: weekStart } } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } },
    ]).toArray(),
    orders.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
    products.find({
      status: 'active',
      $or: [
        { stockMode: 'units', 'variants.stockUnits': { $lte: 3, $gte: 0 } },
        { stockMode: 'pool', bottleStockMl: { $lte: 10 } },
      ],
    }).project({ name: 1, brand: 1, variants: 1, stockMode: 1, bottleStockMl: 1 }).limit(10).toArray(),
    orders.aggregate([
      { $match: { createdAt: { $gte: weekStart } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.productName', qty: { $sum: '$items.qty' } } },
      { $sort: { qty: -1 } },
      { $limit: 5 },
    ]).toArray(),
    orders.aggregate([
      { $match: { createdAt: { $gte: weekStart } } },
      { $group: { _id: { $ifNull: ['$attribution.utmCampaign', 'Direct / unknown'] }, count: { $sum: 1 }, revenue: { $sum: '$total' } } },
      { $sort: { revenue: -1 } },
      { $limit: 8 },
    ]).toArray(),
  ])

  return {
    today: { count: todayAgg[0]?.count ?? 0, revenue: todayAgg[0]?.revenue ?? 0 },
    week: { count: weekAgg[0]?.count ?? 0, revenue: weekAgg[0]?.revenue ?? 0 },
    statusCounts: Object.fromEntries(statusCounts.map((s: any) => [s._id, s.count])),
    lowStock: lowStock.map((p: any) => ({ id: String(p._id), name: p.name, brand: p.brand, variants: p.variants })),
    topProducts: topProducts.map((p: any) => ({ name: p._id, qty: p.qty })),
    byCampaign: channelAgg.map((c: any) => ({ campaign: c._id, count: c.count, revenue: c.revenue })),
  }
})

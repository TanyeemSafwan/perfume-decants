import { orderFiltersSchema } from '#shared/schemas/order-filters'
import { buildOrderMatch, orderSortStage } from '~~/server/utils/order-query'
import { toDisplayTaka } from '#shared/utils/money'

/** CSV export of exactly the current filtered set (no pagination applied). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  // Validate the filter fields normally (pageSize/page are capped there but
  // unused below — export always pulls the full matched set, capped at 10000
  // by the find().limit() call itself).
  const filters = orderFiltersSchema.parse(query)
  const { orders } = await getCollections()

  const match = buildOrderMatch(filters)
  const sort = orderSortStage(filters)
  const docs = await orders.find(match).sort(sort).limit(10000).toArray()

  const header = [
    'Order #', 'Tracking ID', 'Date', 'Status', 'Customer', 'Phone', 'Email',
    'Division', 'District', 'Area', 'Address', 'Items', 'Subtotal', 'Shipping',
    'Total', 'Channel', 'Courier', 'Consignment ID',
  ]

  const rows = docs.map((o: any) => [
    o.orderNumber,
    o.trackingId,
    new Date(o.createdAt).toISOString(),
    o.status,
    o.customer.name,
    o.customer.phone,
    o.customer.email || '',
    o.shipping.division,
    o.shipping.district,
    o.shipping.area,
    o.shipping.address,
    o.items.map((i: any) => `${i.productName} ${i.sizeMl}ml x${i.qty}`).join(' | '),
    toDisplayTaka(o.subtotal),
    toDisplayTaka(o.shippingFee),
    toDisplayTaka(o.total),
    o.channel,
    o.courier?.name || '',
    o.courier?.consignmentId || '',
  ])

  const csv = [header, ...rows]
    .map((row) => row.map(csvEscape).join(','))
    .join('\n')

  setResponseHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setResponseHeader(event, 'Content-Disposition', `attachment; filename="orders-${Date.now()}.csv"`)
  return csv
})

function csvEscape(value: unknown): string {
  let s = String(value ?? '')
  // Customers type these values: stop a spreadsheet from running one as a formula. Plain numbers stay as they are.
  if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) s = `'${s}`
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

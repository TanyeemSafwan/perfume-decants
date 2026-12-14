import type { OrderItemInput, Address } from '#shared/schemas/order'
import type { ProductDoc } from './db'
import { getCollections, ObjectId } from './db'
import { getSettings } from './settings'

export interface PricedItem {
  productId: string
  slug: string
  productName: string
  brand: string
  imageUrl?: string
  variantId: string
  sizeMl: number
  unitPrice: number
  qty: number
  lineTotal: number
}

export interface PricedOrder {
  items: PricedItem[]
  subtotal: number
  shippingFee: number
  discount: number
  total: number
}

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OrderValidationError'
  }
}

/**
 * THE single source of truth for order totals. Re-reads every product and
 * variant from the database and recomputes every number — the client's
 * submitted prices are read nowhere in this function. This is what makes a
 * tampered checkout payload harmless.
 */
export async function priceOrder(
  rawItems: OrderItemInput[],
  shipping: Address,
): Promise<PricedOrder> {
  const { products } = await getCollections()
  const settings = await getSettings()

  const ids = rawItems.map((i) => {
    try {
      return new ObjectId(i.productId)
    } catch {
      throw new OrderValidationError(`Invalid product id: ${i.productId}`)
    }
  })

  const docs = await products.find({ _id: { $in: ids } }).toArray()
  const byId = new Map(docs.map((d) => [String(d._id), d as unknown as ProductDoc]))

  const items: PricedItem[] = rawItems.map((raw) => {
    const product = byId.get(raw.productId)
    if (!product) throw new OrderValidationError('One of the items in your cart no longer exists.')
    if (product.status !== 'active') throw new OrderValidationError(`${product.name} is no longer available.`)

    const variant = product.variants.find((v) => v.id === raw.variantId)
    if (!variant) throw new OrderValidationError(`That size of ${product.name} is no longer available.`)
    if (!variant.isAvailable) throw new OrderValidationError(`${product.name} (${variant.sizeMl}ml) is out of stock.`)

    if (product.stockMode === 'units' && variant.stockUnits !== null && variant.stockUnits < raw.qty) {
      throw new OrderValidationError(`Only ${variant.stockUnits} left of ${product.name} (${variant.sizeMl}ml).`)
    }
    if (product.stockMode === 'pool' && product.bottleStockMl !== null) {
      const needed = variant.sizeMl * raw.qty
      if (needed > product.bottleStockMl) {
        throw new OrderValidationError(`Not enough ${product.name} left to decant that much.`)
      }
    }

    const lineTotal = variant.price * raw.qty
    return {
      productId: String(product._id),
      slug: product.slug,
      productName: product.name,
      brand: product.brand,
      imageUrl: product.images[0]?.url,
      variantId: variant.id,
      sizeMl: variant.sizeMl,
      unitPrice: variant.price,
      qty: raw.qty,
      lineTotal,
    }
  })

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0)

  if (settings.minimumOrderValue && subtotal < settings.minimumOrderValue) {
    throw new OrderValidationError(
      `Minimum order is ৳${(settings.minimumOrderValue / 100).toFixed(0)}. Please add more items.`,
    )
  }

  let shippingFee = settings.defaultShippingFee
  const tier = settings.shippingTiers.find((t) => t.districts.includes(shipping.district))
  if (tier) shippingFee = tier.fee
  if (settings.freeShippingThreshold !== null && subtotal >= settings.freeShippingThreshold) {
    shippingFee = 0
  }

  const discount = 0 // no promo codes in v1
  const total = subtotal + shippingFee - discount

  return { items, subtotal, shippingFee, discount, total }
}

/** Decrements stock after an order is confirmed written. Best-effort; never blocks order creation. */
export async function decrementStock(items: PricedItem[]) {
  const { products } = await getCollections()
  for (const item of items) {
    const product = await products.findOne({ _id: new ObjectId(item.productId) })
    if (!product) continue
    if (product.stockMode === 'units') {
      await products.updateOne(
        { _id: new ObjectId(item.productId), 'variants.id': item.variantId },
        { $inc: { 'variants.$.stockUnits': -item.qty } },
      )
    } else if (product.stockMode === 'pool') {
      await products.updateOne(
        { _id: new ObjectId(item.productId) },
        { $inc: { bottleStockMl: -(item.sizeMl * item.qty) } },
      )
    }
  }
}

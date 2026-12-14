import { z } from 'zod'
import { orderItemInputSchema } from '#shared/schemas/order'

const bodySchema = z.object({ items: z.array(orderItemInputSchema) })

/**
 * Re-reads the cart against the live database so a cart that's been sitting
 * in localStorage for days can't check out at a stale price or on a size
 * that's since sold out. Called when the cart drawer opens and again on
 * checkout load; the actual order endpoint repeats this independently.
 */
export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, bodySchema.parse)
  const { products } = await getCollections()

  const ids = body.items.map((i) => {
    try {
      return new ObjectId(i.productId)
    } catch {
      return null
    }
  }).filter((id): id is InstanceType<typeof ObjectId> => id !== null)

  const docs = await products.find({ _id: { $in: ids } }).toArray()
  const byId = new Map(docs.map((d) => [String(d._id), d]))

  const lines = body.items.map((raw) => {
    const product = byId.get(raw.productId) as any
    if (!product || product.status !== 'active') {
      return { ...raw, valid: false, reason: 'No longer available' }
    }
    const variant = product.variants.find((v: any) => v.id === raw.variantId)
    if (!variant || !variant.isAvailable) {
      return { ...raw, valid: false, reason: 'This size is no longer available', productName: product.name }
    }
    if (product.stockMode === 'units' && variant.stockUnits !== null && variant.stockUnits < raw.qty) {
      return {
        ...raw,
        valid: false,
        reason: `Only ${variant.stockUnits} left`,
        productName: product.name,
        maxQty: variant.stockUnits,
      }
    }
    return {
      ...raw,
      valid: true,
      productName: product.name,
      slug: product.slug,
      brand: product.brand,
      imageUrl: product.images[0]?.url,
      sizeMl: variant.sizeMl,
      unitPrice: variant.price,
      lineTotal: variant.price * raw.qty,
    }
  })

  return {
    lines,
    allValid: lines.every((l) => l.valid),
    subtotal: lines.filter((l) => l.valid).reduce((sum, l: any) => sum + (l.lineTotal || 0), 0),
  }
})

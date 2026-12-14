export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const { products } = await getCollections()

  const doc = await products.findOne({ slug, status: 'active' })
  if (!doc) {
    throw createError({ statusCode: 404, statusMessage: 'Product not found' })
  }

  const related = await products
    .find({ brand: doc.brand, status: 'active', slug: { $ne: doc.slug } })
    .limit(4)
    .toArray()

  return {
    product: serializeProduct(doc as any),
    related: related.map((d) => serializeProduct(d as any)),
  }
})

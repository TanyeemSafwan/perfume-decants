export default defineEventHandler(async (event) => {
  const origin = getRequestURL(event).origin
  const { products, collections } = await getCollections()

  const [activeProducts, activeCollections] = await Promise.all([
    products.find({ status: 'active' }).project({ slug: 1, updatedAt: 1 }).toArray(),
    collections.find({}).project({ slug: 1 }).toArray(),
  ])

  const staticUrls = ['', '/perfumes', '/order', '/track', '/p/about', '/p/faq', '/p/returns', '/p/privacy', '/p/contact']

  const urls = [
    ...staticUrls.map((path) => `<url><loc>${origin}${path}</loc></url>`),
    ...activeProducts.map(
      (p: any) => `<url><loc>${origin}/perfumes/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`,
    ),
    ...activeCollections.map((c: any) => `<url><loc>${origin}/collections/${c.slug}</loc></url>`),
  ]

  setResponseHeader(event, 'Content-Type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`
})

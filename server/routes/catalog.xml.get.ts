import { toDisplayTaka } from '#shared/utils/money'

/**
 * Meta (Facebook/Instagram) product catalog feed. Each decant SIZE becomes
 * its own feed item — not each product — because each size has its own
 * price and availability, which is exactly what catalog ads need. Import
 * this URL in Meta Commerce Manager as a scheduled feed.
 */
export default defineEventHandler(async (event) => {
  const origin = getRequestURL(event).origin
  const { products } = await getCollections()
  const docs = await products.find({ status: 'active' }).toArray()

  const items: string[] = []
  for (const p of docs as any[]) {
    for (const v of p.variants) {
      if (!v.isAvailable) continue
      const id = `${p._id}-${v.id}`
      const title = `${p.brand} ${p.name} — ${v.sizeMl}ml Decant`
      const image = p.images[0]?.url || ''
      items.push(`
        <item>
          <g:id>${escapeXml(id)}</g:id>
          <g:title>${escapeXml(title)}</g:title>
          <g:description>${escapeXml(p.shortDescription || p.description || title)}</g:description>
          <g:link>${origin}/perfumes/${p.slug}?size=${v.sizeMl}</g:link>
          <g:image_link>${escapeXml(image)}</g:image_link>
          <g:brand>${escapeXml(p.brand)}</g:brand>
          <g:condition>new</g:condition>
          <g:availability>in stock</g:availability>
          <g:price>${toDisplayTaka(v.price).toFixed(2)} BDT</g:price>
          <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Perfume &amp; Cologne</g:google_product_category>
        </item>`)
    }
  }

  setResponseHeader(event, 'Content-Type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Essence Decants Catalog</title>
    <link>${origin}</link>
    <description>Perfume decants catalog feed</description>
    ${items.join('')}
  </channel>
</rss>`
})

function escapeXml(s: string) {
  return String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]!))
}

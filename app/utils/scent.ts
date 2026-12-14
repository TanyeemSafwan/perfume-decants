/** A perfume's colour comes from its scent family, read off its notes. */
export const families = {
  fresh: { label: 'Fresh', field: '#1c5752', liquid: '#8fd6c2' },
  floral: { label: 'Floral', field: '#9e345c', liquid: '#f5a9bf' },
  warm: { label: 'Sweet and warm', field: '#85440f', liquid: '#f0ac43' },
  deep: { label: 'Leather and oud', field: '#33202d', liquid: '#b5653a' },
} as const

export type Family = keyof typeof families

export function scentFamily(notes?: { top?: string[]; heart?: string[]; base?: string[] }): Family {
  const all = [...(notes?.top ?? []), ...(notes?.heart ?? []), ...(notes?.base ?? [])].join(' ').toLowerCase()
  if (/leather|oud/.test(all)) return 'deep'
  if (/tobacco|rum|date|praline|cocoa|honey|caramel/.test(all)) return 'warm'
  if (/orange blossom|violet|peony|iris|tuberose/.test(all)) return 'floral'
  return 'fresh'
}

/** The shop's own photo, if it has one. The seeded stock pictures show other bottles, so they don't count. */
export function realPhoto(product: any): string | undefined {
  const images = product?.images ?? (product?.image ? [product.image] : [])
  return images.find(
    (i: any) => i?.url && !i.publicId?.startsWith('demo/') && !i.url.includes('images.unsplash.com'),
  )?.url
}

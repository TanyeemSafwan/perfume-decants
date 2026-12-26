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

/** A product's first picture, from either the full product or the quick-order row. */
export function mainPhoto(product: any): string | undefined {
  return (product?.images?.[0] ?? product?.image)?.url
}

/** The sizes on sale right now, smallest first. */
export function sizesOf(product: any): any[] {
  return (product?.variants ?? []).filter((v: any) => v.isAvailable !== false).sort((a: any, b: any) => a.sizeMl - b.sizeMl)
}

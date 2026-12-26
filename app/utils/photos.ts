/** Stock photographs from Unsplash, used until the shop has its own. */
export const photos = {
  hero: '1622618991746-fe6004db3a47',
  about: '1624824022425-c40966b056da',
  pour: '1733660227168-444e3c751a1e',
  satin: '1733660227163-01bc46e0d7d7',
}

const collectionPhotos: Record<string, string> = {
  niche: '1617839400561-d55457a29da2',
  'office-safe': '1693960794438-38ff837bd04a',
  winter: '1617661338085-d1ec6a89a6d8',
}
const spare = ['1733660227168-444e3c751a1e', '1733660227163-01bc46e0d7d7', '1638295916768-459f6cf440bc']

export function unsplash(id: string, w: number, extra = '') {
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop${extra}`
}

/** A collection's own picture from the admin panel if it has one, otherwise a stock one. */
export function collectionPhoto(c: { slug: string; heroImage?: string }, index = 0, w = 1000) {
  return c.heroImage || unsplash(collectionPhotos[c.slug] ?? spare[index % spare.length]!, w)
}

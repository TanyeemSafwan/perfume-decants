import { z } from 'zod'

export const collectionSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1).max(80),
  description: z.string().max(400).default(''),
  heroImage: z.string().optional(),
  productIds: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
})
export type CollectionInput = z.infer<typeof collectionSchema>

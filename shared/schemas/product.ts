import { z } from 'zod'

export const concentrationEnum = z.enum(['EDC', 'EDT', 'EDP', 'Parfum', 'Extrait', 'Oil'])
export const genderEnum = z.enum(['men', 'women', 'unisex'])
export const productStatusEnum = z.enum(['draft', 'active', 'archived'])
export const stockModeEnum = z.enum(['none', 'units', 'pool'])

export const variantSchema = z.object({
  id: z.string().min(1),
  sizeMl: z.number().positive().max(1000),
  price: z.number().int().nonnegative(), // poisha
  compareAtPrice: z.number().int().nonnegative().nullable().default(null),
  stockUnits: z.number().int().nonnegative().nullable().default(null),
  isAvailable: z.boolean().default(true),
  isDefault: z.boolean().default(false),
})
export type Variant = z.infer<typeof variantSchema>

export const productImageSchema = z.object({
  publicId: z.string().min(1),
  url: z.string().url(),
  alt: z.string().default(''),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
})
export type ProductImage = z.infer<typeof productImageSchema>

export const notesSchema = z.object({
  top: z.array(z.string()).default([]),
  heart: z.array(z.string()).default([]),
  base: z.array(z.string()).default([]),
})

export const productSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase, hyphenated slug'),
  name: z.string().min(1).max(120),
  brand: z.string().min(1).max(80),
  concentration: concentrationEnum,
  gender: genderEnum.default('unisex'),
  shortDescription: z.string().max(240).default(''),
  description: z.string().max(4000).default(''),
  notes: notesSchema.default({ top: [], heart: [], base: [] }),
  accords: z.array(z.string()).default([]),
  longevity: z.number().int().min(1).max(5).default(3),
  sillage: z.number().int().min(1).max(5).default(3),
  batchCode: z.string().max(60).optional(),
  origin: z.string().max(120).optional(),
  variants: z.array(variantSchema).min(1, 'At least one size is required'),
  stockMode: stockModeEnum.default('none'),
  bottleStockMl: z.number().nonnegative().nullable().default(null),
  images: z.array(productImageSchema).default([]),
  status: productStatusEnum.default('draft'),
  featured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  collectionSlugs: z.array(z.string()).default([]),
  seo: z.object({
    title: z.string().max(70).optional(),
    description: z.string().max(160).optional(),
  }).default({}),
  sortOrder: z.number().int().default(0),
})
export type ProductInput = z.infer<typeof productSchema>

export const productUpdateSchema = productSchema.partial()

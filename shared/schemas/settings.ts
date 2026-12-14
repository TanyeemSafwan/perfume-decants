import { z } from 'zod'

export const shippingTierSchema = z.object({
  label: z.string().min(1),
  districts: z.array(z.string()).default([]), // empty = "everywhere else" fallback tier
  fee: z.number().int().nonnegative(), // poisha
})

export const settingsSchema = z.object({
  storeName: z.string().min(1),
  storePhone: z.string().min(1),
  messengerUrl: z.string().optional(),
  whatsappUrl: z.string().optional(),
  announcementText: z.string().max(200).optional(),
  freeShippingThreshold: z.number().int().nonnegative().nullable().default(null),
  shippingTiers: z.array(shippingTierSchema).default([]),
  defaultShippingFee: z.number().int().nonnegative().default(8000),
  minimumOrderValue: z.number().int().nonnegative().default(0),
  seo: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }).default({}),
  maintenanceMode: z.boolean().default(false),
})
export type Settings = z.infer<typeof settingsSchema>

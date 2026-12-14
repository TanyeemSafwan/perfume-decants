import { z } from 'zod'
import { isValidBdPhone } from '../utils/phone'

export const orderStatusEnum = z.enum([
  'pending',
  'confirmed',
  'decanting',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
])
export type OrderStatus = z.infer<typeof orderStatusEnum>

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'pending',
  'confirmed',
  'decanting',
  'packed',
  'shipped',
  'delivered',
]

export const paymentStatusEnum = z.enum(['unpaid', 'paid', 'refunded'])
export const channelEnum = z.enum(['quick', 'cart'])

export const addressSchema = z.object({
  division: z.string().min(1, 'Division is required'),
  district: z.string().min(1, 'District is required'),
  area: z.string().min(1, 'Area is required'),
  address: z.string().min(5, 'Street address is required').max(400),
  landmark: z.string().max(200).optional(),
  note: z.string().max(400).optional(),
})
export type Address = z.infer<typeof addressSchema>

export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  qty: z.number().int().positive().max(50),
})
export type OrderItemInput = z.infer<typeof orderItemInputSchema>

export const attributionSchema = z.object({
  fbclid: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  referrer: z.string().optional(),
}).default({})

/** What the client actually submits. Prices are NEVER trusted from here. */
export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().min(1, 'Name is required').max(120),
    phone: z.string().refine(isValidBdPhone, 'Enter a valid Bangladeshi mobile number'),
    email: z.string().email().optional().or(z.literal('')),
  }),
  shipping: addressSchema,
  items: z.array(orderItemInputSchema).min(1, 'Cart is empty'),
  channel: channelEnum.default('cart'),
  attribution: attributionSchema,
  // Honeypot — must stay empty. A filled value signals a bot.
  website: z.string().max(0).optional(),
  // Anti-spam: ms since the form was first rendered.
  formRenderedAt: z.number().optional(),
})
export type CreateOrderInput = z.infer<typeof createOrderSchema>

export const orderStatusHistoryEntrySchema = z.object({
  status: orderStatusEnum,
  note: z.string().max(400).optional(),
  at: z.date(),
  by: z.string(),
})

export const courierSchema = z.object({
  name: z.string().optional(),
  consignmentId: z.string().optional(),
})

/** Full order document shape, as stored. */
export const orderSchema = z.object({
  orderNumber: z.string(),
  trackingId: z.string(),
  customer: z.object({
    name: z.string(),
    phone: z.string(),
    phoneNormalized: z.string(),
    email: z.string().optional(),
    userId: z.string().optional(),
  }),
  channel: channelEnum,
  shipping: addressSchema,
  items: z.array(z.object({
    productId: z.string(),
    slug: z.string(),
    productName: z.string(),
    brand: z.string(),
    imageUrl: z.string().optional(),
    variantId: z.string(),
    sizeMl: z.number(),
    unitPrice: z.number().int(),
    qty: z.number().int(),
    lineTotal: z.number().int(),
  })),
  subtotal: z.number().int(),
  shippingFee: z.number().int(),
  discount: z.number().int(),
  total: z.number().int(),
  paymentMethod: z.literal('cod'),
  paymentStatus: paymentStatusEnum,
  status: orderStatusEnum,
  statusHistory: z.array(orderStatusHistoryEntrySchema),
  courier: courierSchema.optional(),
  attribution: attributionSchema,
  adminNote: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Order = z.infer<typeof orderSchema>

export const updateOrderStatusSchema = z.object({
  status: orderStatusEnum,
  note: z.string().max(400).optional(),
})

export const assignCourierSchema = z.object({
  name: z.string().min(1).optional(),
  consignmentId: z.string().min(1).optional(),
})

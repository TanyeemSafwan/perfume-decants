import { z } from 'zod'
import { orderStatusEnum, paymentStatusEnum, channelEnum } from './order'

/**
 * Query-string shape for the admin orders screen. Every field is optional and
 * they AND together. Kept in `shared/` so the admin UI and the API endpoint
 * validate against the exact same contract, and so the UI can serialize this
 * straight into the URL.
 */
export const orderFiltersSchema = z.object({
  q: z.string().optional(), // search: order#, tracking id, phone, name, email, address
  status: z.array(orderStatusEnum).optional(),
  paymentStatus: z.array(paymentStatusEnum).optional(),
  channel: channelEnum.optional(),
  dateFrom: z.string().optional(), // ISO date
  dateTo: z.string().optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  courier: z.string().optional(), // courier name, or "none"
  productId: z.string().optional(),
  brand: z.string().optional(),
  sizeMl: z.coerce.number().optional(),
  minTotal: z.coerce.number().optional(), // poisha
  maxTotal: z.coerce.number().optional(),
  itemCount: z.enum(['single', 'multi']).optional(),
  customerType: z.enum(['new', 'repeat']).optional(),
  flag: z.enum(['hasNote', 'duplicatePhone', 'suspicious', 'stale']).optional(),
  utmCampaign: z.string().optional(),
  fromFacebook: z.coerce.boolean().optional(),
  sort: z.enum(['newest', 'oldest', 'highest', 'lowest', 'mostItems', 'needsAttention']).default('needsAttention'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(200).default(30),
})
export type OrderFilters = z.infer<typeof orderFiltersSchema>

export const SAVED_VIEWS = [
  { key: 'needsConfirming', label: 'Needs confirming', filters: { status: ['pending'], sort: 'oldest' } },
  { key: 'readyToShip', label: 'Ready to ship', filters: { status: ['confirmed', 'packed'], sort: 'oldest' } },
  { key: 'outForDelivery', label: 'Out for delivery', filters: { status: ['shipped'], sort: 'oldest' } },
  { key: 'stale', label: 'Stale (48h+)', filters: { flag: 'stale' as const, sort: 'oldest' } },
  { key: 'today', label: "Today's orders", filters: { dateFrom: 'today', sort: 'newest' } },
] as const

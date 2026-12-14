/**
 * Shared order-submission logic for both checkout.vue and the quick-order
 * page — one pipeline, two front doors, as the plan specifies. Handles the
 * honeypot/min-fill-time anti-spam fields and fires the Meta Pixel Purchase
 * event client-side with the same event_id the server sends to the CAPI, so
 * Meta deduplicates.
 */
export function useOrderSubmit() {
  const cart = useCartStore()
  const { get: getAttribution } = useAttribution()
  const { track } = useMetaPixel()
  const renderedAt = Date.now()

  const submitting = ref(false)
  const submitError = ref<string | null>(null)

  interface SubmitInput {
    name: string
    phone: string
    email?: string
    division: string
    district: string
    area: string
    address: string
    landmark?: string
    note?: string
    channel: 'quick' | 'cart'
    website?: string // honeypot
  }

  async function submit(input: SubmitInput) {
    submitting.value = true
    submitError.value = null
    try {
      const result = await $fetch('/api/orders', {
        method: 'POST',
        body: {
          customer: { name: input.name, phone: input.phone, email: input.email || '' },
          shipping: {
            division: input.division,
            district: input.district,
            area: input.area,
            address: input.address,
            landmark: input.landmark,
            note: input.note,
          },
          items: cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })),
          channel: input.channel,
          attribution: getAttribution(),
          website: input.website || '',
          formRenderedAt: renderedAt,
        },
      })

      track('Purchase', { value: result.total / 100, currency: 'BDT' }, result.metaEventId)
      cart.clear()
      return result
    } catch (err: any) {
      submitError.value = err?.data?.statusMessage || err?.message || 'Something went wrong. Please try again.'
      throw err
    } finally {
      submitting.value = false
    }
  }

  return { submit, submitting, submitError }
}

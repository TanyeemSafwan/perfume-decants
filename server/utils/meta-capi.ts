import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'
import { getClientIp } from './ratelimit'

/**
 * Sends a server-side event to Meta's Conversions API, matched to the
 * browser-side pixel event by a shared event_id so Meta deduplicates them.
 * The browser pixel alone misses a large share of events inside the Facebook
 * / Instagram in-app browsers this store's traffic mostly arrives through,
 * so the server-side leg is what keeps ad optimization data honest.
 *
 * No-ops silently if META_PIXEL_ID / META_CAPI_TOKEN aren't configured, so
 * the store works fully before you've set up a Meta ad account.
 */

function sha256(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex')
}

interface CapiEventInput {
  event: H3Event
  eventName: 'Purchase' | 'InitiateCheckout' | 'ViewContent' | 'Lead'
  eventId: string
  sourceUrl: string
  email?: string
  phone?: string
  value?: number // in display currency (taka), not poisha
  currency?: string
  contentIds?: string[]
}

export async function sendMetaCapiEvent(input: CapiEventInput): Promise<void> {
  const config = useRuntimeConfig()
  if (!config.metaPixelId || !config.metaCapiToken) return

  const h3event = input.event
  const userData: Record<string, unknown> = {
    client_ip_address: getClientIp(h3event),
    client_user_agent: getRequestHeader(h3event, 'user-agent') || '',
  }
  if (input.email) userData.em = [sha256(input.email)]
  if (input.phone) userData.ph = [sha256(input.phone.replace(/\D/g, ''))]

  const body = {
    data: [{
      event_name: input.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: input.eventId,
      event_source_url: input.sourceUrl,
      action_source: 'website',
      user_data: userData,
      custom_data: {
        currency: input.currency || 'BDT',
        value: input.value,
        content_ids: input.contentIds,
      },
    }],
  }

  try {
    await $fetch(
      `https://graph.facebook.com/v21.0/${config.metaPixelId}/events`,
      {
        method: 'POST',
        query: { access_token: config.metaCapiToken },
        body,
      },
    )
  } catch (err) {
    // Never let a Meta API hiccup fail the actual order.
    console.error('[meta-capi] send failed', err)
  }
}

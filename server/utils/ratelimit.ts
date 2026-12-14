import type { H3Event } from 'h3'

/**
 * Simple in-memory fixed-window rate limiter. Good enough for a single-region
 * Netlify Function deployment at this traffic scale — it resets whenever an
 * instance cold-starts, which is an acceptable trade for zero infra cost.
 * If this ever needs to be airtight, swap the Map for Atlas or Upstash Redis.
 */
const buckets = new Map<string, { count: number; resetAt: number }>()

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number } {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, remaining: limit - 1 }
  }

  bucket.count++
  if (bucket.count > limit) return { ok: false, remaining: 0 }
  return { ok: true, remaining: limit - bucket.count }
}

export function getClientIp(event: H3Event): string {
  return (
    getRequestHeader(event, 'x-nf-client-connection-ip') ||
    getRequestHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim() ||
    event.node.req.socket.remoteAddress ||
    'unknown'
  )
}

export function assertRateLimit(event: H3Event, scope: string, limit: number, windowMs: number) {
  const ip = getClientIp(event)
  const { ok } = rateLimit(`${scope}:${ip}`, limit, windowMs)
  if (!ok) {
    throw createError({ statusCode: 429, statusMessage: 'Too many requests. Please try again shortly.' })
  }
}

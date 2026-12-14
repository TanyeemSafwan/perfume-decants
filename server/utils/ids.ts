import { randomBytes } from 'node:crypto'
import { nextSequence } from './db'

// Unambiguous alphabet: no 0/O, no 1/I — easy to read off a screenshot,
// and at 8 chars (34^8 ≈ 1.7×10^12 combos) far too large to enumerate.
const TRACKING_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export function generateTrackingId(length = 8): string {
  const bytes = randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) {
    out += TRACKING_ALPHABET[bytes[i] % TRACKING_ALPHABET.length]
  }
  return out
}

export async function generateOrderNumber(): Promise<string> {
  const seq = await nextSequence('order_number')
  return `DC-${1000 + seq}`
}

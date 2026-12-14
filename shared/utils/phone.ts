/**
 * Phone is the customer's identity in this store — required everywhere, while
 * email is optional. This file is the single source of truth for validating
 * and normalizing a Bangladeshi mobile number so "+880 1712-345678",
 * "01712345678" and "8801712345678" all resolve to the same customer.
 */

const BD_MOBILE_RE = /^(?:\+?880|0)?1[3-9]\d{8}$/

export function isValidBdPhone(raw: string): boolean {
  const digits = raw.replace(/[^\d+]/g, '')
  return BD_MOBILE_RE.test(digits)
}

/** Normalizes any accepted input down to the bare 11-digit local form: 01712345678 */
export function normalizeBdPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('880')) digits = digits.slice(3)
  if (digits.length === 10 && digits[0] === '1') digits = `0${digits}`
  return digits
}

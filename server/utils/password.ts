import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCb)
const KEY_LEN = 64

/**
 * scrypt-based password hashing. Deliberately NOT bcrypt/argon2: those need
 * native bindings that are a recurring source of breakage on Netlify
 * Functions' serverless bundling. node:crypto's scrypt ships with Node itself,
 * needs no native addon, and is a strong, well-reviewed KDF.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const derived = (await scrypt(password, salt, KEY_LEN)) as Buffer
  return `scrypt:${salt.toString('hex')}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [scheme, saltHex, hashHex] = stored.split(':')
    if (scheme !== 'scrypt' || !saltHex || !hashHex) return false
    const salt = Buffer.from(saltHex, 'hex')
    const expected = Buffer.from(hashHex, 'hex')
    const derived = (await scrypt(password, salt, expected.length)) as Buffer
    return derived.length === expected.length && timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

/**
 * A fixed, precomputed hash to run verifyPassword() against when no account
 * exists for the given email/phone. Keeps the login endpoint's timing
 * identical whether or not the account exists, so timing can't be used to
 * enumerate valid emails/phones.
 */
export const DUMMY_HASH = 'scrypt:' + '00'.repeat(16) + ':' + '00'.repeat(KEY_LEN)

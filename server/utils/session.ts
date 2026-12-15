import type { H3Event } from 'h3'

/**
 * Two completely separate sealed-cookie sessions, each with its own cookie
 * name and seal password:
 *   - admin session  → __Host-asid  (admins collection, role owner|staff)
 *   - customer session → __Host-csid (users collection, optional accounts)
 *
 * They can never satisfy each other: a logged-in customer carries no admin
 * claim, and vice versa. This is the real access control for the admin
 * panel — the secret URL path is obscurity on top of it, not a substitute.
 */

interface AdminSessionData {
  adminId?: string
  email?: string
  role?: 'owner' | 'staff'
}

interface CustomerSessionData {
  userId?: string
  phone?: string
}

// __Host- cookie prefix requires Secure to always be set, which breaks local
// http dev. Use the plain name in dev, the hardened __Host- prefix in prod.
const isProd = process.env.NODE_ENV === 'production'

/** Refuses the built-in development passwords anywhere but on a developer's machine. */
function sealPassword(value: string, name: string) {
  if (!import.meta.dev && (value.length < 32 || value.startsWith('dev-'))) {
    throw createError({ statusCode: 500, statusMessage: `${name} is not configured.` })
  }
  return value
}

export async function adminSession(event: H3Event) {
  const config = useRuntimeConfig()
  return useSession<AdminSessionData>(event, {
    name: isProd ? '__Host-asid' : 'asid',
    password: sealPassword(config.adminSessionPassword, 'ADMIN_SESSION_PASSWORD'),
    maxAge: 60 * 60 * 12, // 12h
    cookie: { sameSite: 'lax', secure: isProd, path: '/' },
  })
}

export async function customerSession(event: H3Event) {
  const config = useRuntimeConfig()
  return useSession<CustomerSessionData>(event, {
    name: isProd ? '__Host-csid' : 'csid',
    password: sealPassword(config.customerSessionPassword, 'CUSTOMER_SESSION_PASSWORD'),
    maxAge: 60 * 60 * 24 * 30, // 30d
    cookie: { sameSite: 'lax', secure: isProd, path: '/' },
  })
}

/** Throws 404 (never 401/403) so an unauthenticated probe of /api/admin/** learns nothing. */
export async function requireAdmin(event: H3Event) {
  const session = await adminSession(event)
  if (!session.data.adminId) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  return session.data
}

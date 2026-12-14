/**
 * Hard gate on every /api/admin/** route. Returns 404 (never 401/403) when
 * there's no valid admin session, so an attacker probing the API can't even
 * tell the route exists. The login endpoint itself is explicitly excluded —
 * it has its own rate limiting instead.
 */
export default defineEventHandler(async (event) => {
  const path = event.path || event.node.req.url || ''
  if (!path.startsWith('/api/admin/')) return
  if (path === '/api/admin/auth/login') return

  await requireAdmin(event)
})

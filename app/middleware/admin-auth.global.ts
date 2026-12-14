/**
 * Client-side gate for the admin panel. This is a convenience redirect, not
 * the real security boundary — that's the server-side 404 in
 * server/middleware/01.admin-guard.ts. Even if this were bypassed, every
 * admin API call still fails closed on the server.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const config = useRuntimeConfig().public
  const prefix = `/${config.adminPanelPath}`
  if (!to.path.startsWith(prefix)) return
  if (to.path === `${prefix}/login`) return

  try {
    const me = await $fetch('/api/admin/auth/me')
    if (!me?.email) return navigateTo(`${prefix}/login`)
  } catch {
    return navigateTo(`${prefix}/login`)
  }
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const session = await adminSession(event)
  await session.clear()
  return { ok: true }
})

export default defineEventHandler(async (event) => {
  const session = await customerSession(event)
  await session.clear()
  return { ok: true }
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const session = await adminSession(event)
  return { email: session.data.email, role: session.data.role }
})

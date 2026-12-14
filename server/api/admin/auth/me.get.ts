export default defineEventHandler(async (event) => {
  const session = await adminSession(event)
  return { email: session.data.email, role: session.data.role }
})

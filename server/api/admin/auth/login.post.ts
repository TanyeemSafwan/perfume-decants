import { adminLoginSchema } from '#shared/schemas/auth'

const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'admin-login', 10, 10 * 60 * 1000)

  const body = await readValidatedBody(event, adminLoginSchema.parse)
  const { admins } = await getCollections()

  const admin = await admins.findOne({ email: body.email.toLowerCase() })

  if (admin?.lockedUntil && admin.lockedUntil > new Date()) {
    throw createError({
      statusCode: 423,
      statusMessage: 'Account temporarily locked due to failed attempts. Try again later.',
    })
  }

  const ok = await verifyPassword(body.password, admin?.passwordHash ?? DUMMY_HASH)

  if (!admin || !ok) {
    if (admin) {
      const failedAttempts = admin.failedAttempts + 1
      const lockedUntil = failedAttempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MS) : null
      await admins.updateOne({ _id: admin._id }, { $set: { failedAttempts, lockedUntil } })
    }
    throw createError({ statusCode: 401, statusMessage: 'Incorrect email or password' })
  }

  await admins.updateOne(
    { _id: admin._id },
    { $set: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } },
  )

  const session = await adminSession(event)
  await session.update({ adminId: String(admin._id), email: admin.email, role: admin.role })

  return { id: String(admin._id), email: admin.email, role: admin.role }
})

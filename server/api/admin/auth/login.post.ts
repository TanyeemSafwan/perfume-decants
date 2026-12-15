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

  // The old setup default is written in this public repository, so the live site never accepts it.
  const isPublicDefault = !import.meta.dev && body.password === 'change-this-password'
  const ok = (await verifyPassword(body.password, admin?.passwordHash ?? DUMMY_HASH)) && !isPublicDefault

  if (!admin || !ok) {
    if (admin) {
      // Counted inside the database, so guesses sent at the same moment are all counted.
      await admins.updateOne({ _id: admin._id }, [
        { $set: { failedAttempts: { $add: ['$failedAttempts', 1] } } },
        { $set: { lockedUntil: { $cond: [{ $gte: ['$failedAttempts', MAX_ATTEMPTS] }, new Date(Date.now() + LOCK_MS), null] } } },
      ])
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

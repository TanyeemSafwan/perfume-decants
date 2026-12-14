import { customerLoginSchema } from '#shared/schemas/auth'
import { normalizeBdPhone } from '#shared/utils/phone'

export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'customer-login', 10, 10 * 60 * 1000)

  const body = await readValidatedBody(event, customerLoginSchema.parse)
  const phoneNormalized = normalizeBdPhone(body.phone)
  const { users } = await getCollections()

  const user = await users.findOne({ phoneNormalized })
  // Always run verifyPassword — against the dummy hash when no user exists —
  // so response timing doesn't reveal whether the phone number is registered.
  const ok = await verifyPassword(body.password, user?.passwordHash ?? DUMMY_HASH)

  if (!user || !ok) {
    throw createError({ statusCode: 401, statusMessage: 'Incorrect phone number or password' })
  }

  const session = await customerSession(event)
  await session.update({ userId: String(user._id), phone: phoneNormalized })

  return { id: String(user._id), name: user.name, phone: user.phone }
})

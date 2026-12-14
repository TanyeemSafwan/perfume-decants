import { customerRegisterSchema } from '#shared/schemas/auth'
import { normalizeBdPhone } from '#shared/utils/phone'

export default defineEventHandler(async (event) => {
  assertRateLimit(event, 'register', 5, 10 * 60 * 1000)

  const body = await readValidatedBody(event, customerRegisterSchema.parse)
  const phoneNormalized = normalizeBdPhone(body.phone)
  const { users } = await getCollections()

  const existing = await users.findOne({ phoneNormalized })
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'An account with this phone number already exists.' })
  }

  const passwordHash = await hashPassword(body.password)
  const now = new Date()
  const result = await users.insertOne({
    phoneNormalized,
    phone: body.phone,
    name: body.name,
    email: body.email || undefined,
    passwordHash,
    addresses: [],
    createdAt: now,
  } as any)

  const session = await customerSession(event)
  await session.update({ userId: String(result.insertedId), phone: phoneNormalized })

  return { id: String(result.insertedId), name: body.name, phone: body.phone }
})

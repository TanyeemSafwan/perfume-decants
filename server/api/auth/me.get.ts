export default defineEventHandler(async (event) => {
  const session = await customerSession(event)
  if (!session.data.userId) return { user: null }

  const { users } = await getCollections()
  const user = await users.findOne({ _id: new ObjectId(session.data.userId) })
  if (!user) return { user: null }

  return {
    user: {
      id: String(user._id),
      name: user.name,
      phone: user.phone,
      email: user.email,
      addresses: user.addresses,
    },
  }
})

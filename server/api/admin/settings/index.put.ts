import { settingsSchema } from '#shared/schemas/settings'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, settingsSchema.partial().parse)
  return await updateSettings(body)
})

import { createHash } from 'node:crypto'

/**
 * Signs a Cloudinary upload request so the admin's browser can upload the
 * image file directly to Cloudinary — never through a Netlify Function —
 * avoiding the function payload-size limit entirely. This endpoint returns
 * only a signature, never the API secret itself.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const config = useRuntimeConfig()
  if (!config.cloudinaryCloudName || !config.cloudinaryApiKey || !config.cloudinaryApiSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Cloudinary is not configured. Set CLOUDINARY_* in .env.',
    })
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'perfume-decants'
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${config.cloudinaryApiSecret}`
  const signature = createHash('sha1').update(paramsToSign).digest('hex')

  return {
    cloudName: config.cloudinaryCloudName,
    apiKey: config.cloudinaryApiKey,
    timestamp,
    folder,
    signature,
  }
})

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  setResponseHeader(event, 'Content-Type', 'text/plain')
  return [
    'User-agent: *',
    'Allow: /',
    `Disallow: /${config.adminPanelPath}/`,
    'Disallow: /account/',
    'Disallow: /track/',
    'Disallow: /api/',
    '',
    `Sitemap: ${getRequestURL(event).origin}/sitemap.xml`,
  ].join('\n')
})

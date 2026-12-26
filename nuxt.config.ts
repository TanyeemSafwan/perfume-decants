import tailwindcss from '@tailwindcss/vite'

// The repository is public, so the fallback passwords below are known to everyone. Never deploy with them.
if (process.env.NETLIFY) {
  for (const name of ['ADMIN_SESSION_PASSWORD', 'CUSTOMER_SESSION_PASSWORD']) {
    if ((process.env[name]?.length ?? 0) < 32) {
      throw new Error(`${name} is missing or shorter than 32 characters. Set it in Netlify's environment variables.`)
    }
  }
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devtools: { enabled: true },

  // Flat component names regardless of subfolder (ProductCard, not ProductProductCard).
  components: [{ path: '~/components', pathPrefix: false }],

  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@pinia/nuxt',
  ],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'theme-color', content: '#ffffff' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  runtimeConfig: {
    mongodbUri: process.env.MONGODB_URI || '',
    mongodbDbName: process.env.MONGODB_DB_NAME || 'perfume_decants',
    adminSessionPassword: process.env.ADMIN_SESSION_PASSWORD || 'dev-admin-session-password-change-me-32chars',
    customerSessionPassword: process.env.CUSTOMER_SESSION_PASSWORD || 'dev-customer-session-password-change-32ch',
    adminPanelPath: process.env.ADMIN_PANEL_PATH || 'control-7f3k92',
    metaPixelId: process.env.META_PIXEL_ID || '',
    metaCapiToken: process.env.META_CAPI_TOKEN || '',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    public: {
      storeName: process.env.NUXT_PUBLIC_STORE_NAME || 'Essence Decants',
      storePhone: process.env.NUXT_PUBLIC_STORE_PHONE || '01700000000',
      messengerUrl: process.env.NUXT_PUBLIC_MESSENGER_URL || 'https://m.me/',
      whatsappUrl: process.env.NUXT_PUBLIC_WHATSAPP_URL || '',
      metaPixelId: process.env.META_PIXEL_ID || '',
      adminPanelPath: process.env.ADMIN_PANEL_PATH || 'control-7f3k92',
    },
  },

  routeRules: {
    '/p/**': { prerender: true },
    '/cart': { ssr: false },
    '/checkout': { ssr: false },
    '/receipt/**': { ssr: false, robots: false },
    '/track/**': { ssr: false, robots: false },
    '/account/**': { ssr: false, robots: false },
    '/control-7f3k92/**': {
      ssr: false,
      robots: false,
      headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
    },
  },

  // Page caching is for the live site only: in development it keeps serving the page as it was before your last edit.
  $production: {
    routeRules: {
      '/': { swr: 600 },
      '/order': { swr: 300 },
      '/perfumes': { swr: 300 },
      '/perfumes/**': { swr: 300 },
    },
  },

  nitro: {
    preset: 'netlify',
  },

  image: {
    provider: process.env.CLOUDINARY_CLOUD_NAME ? 'cloudinary' : undefined,
    cloudinary: {
      baseURL: process.env.CLOUDINARY_CLOUD_NAME
        ? `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`
        : undefined,
    },
  },

  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
      subsets: ['latin', 'latin-ext', 'bengali'],
    },
    families: [
      { name: 'Anek Bangla', provider: 'google', global: true },
    ],
  },

  icon: {
    mode: 'svg',
  },

  typescript: {
    strict: true,
  },
})

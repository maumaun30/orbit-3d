export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '~/assets/css/main.css', viewer: false },

  // Tres* tags are custom renderer elements, not DOM/Vue components.
  vue: {
    compilerOptions: {
      isCustomElement: (tag: string) => tag.startsWith('Tres') && tag !== 'TresCanvas',
    },
  },

  build: { transpile: ['@tresjs/core', '@tresjs/cientos'] },

  runtimeConfig: {
    public: {
      // Absolute URL for OG tags. Vercel exposes the production domain automatically.
      siteUrl:
        process.env.NUXT_PUBLIC_SITE_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#F5F5F3', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0E0E10', media: '(prefers-color-scheme: dark)' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' },
      ],
      script: [
        // GTM-ready: dataLayer exists before any push. Drop the GTM snippet in to go live.
        { innerHTML: 'window.dataLayer=window.dataLayer||[];' },
        // Apply saved/system theme before first paint to avoid a flash.
        { innerHTML: "try{var t=localStorage.getItem('orbit-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}" },
      ],
    },
  },

  typescript: { strict: true },
})

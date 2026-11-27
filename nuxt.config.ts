// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/fonts', 'nuxt-auth-utils'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/main.css'],
  routeRules: {
    '/app': { ssr: false }, // gra zależy od Web Audio i stanu przeglądarki
    '/bitwa/**': { ssr: false }, // pokój bitwy: odpytywanie stanu + Web Audio
  },
  app: {
    head: {
      title: 'Szpakudle: zgadnij numer Szpaku',
      htmlAttrs: { lang: 'pl' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'theme-color', content: '#0b0b0c' },
        { name: 'description', content: 'Nieoficjalna, fanowska gra: zgadnij utwór Szpaku z fragmentu 0,2–15 s.' },
      ],
    },
  },
  fonts: {
    families: [
      { name: 'Big Shoulders Display', provider: 'google', weights: [800, 900] },
      { name: 'Archivo', provider: 'google', weights: [400, 500, 600, 700, 800] },
    ],
  },
})

// https://nuxt.com/docs/api/configuration/nuxt-config
import { localizePath } from './app/utils/locale-routes.js'

// Applique le thème (clair / sombre) avant le premier affichage, pour éviter le flash blanc.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('pf-theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}})()`

// Adresse publique du site, sans « / » final : sert aux URL canoniques, au sitemap et à l'image de partage.
// La variable d'environnement NUXT_PUBLIC_SITE_URL la remplace si besoin (ex. : un site de préproduction).
const SITE_URL = (process.env.NUXT_PUBLIC_SITE_URL || 'https://promptailor.org').replace(/\/$/, '')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: { siteUrl: SITE_URL }
  },

  // Chaque page existe aussi en anglais sous /en (même composant, langue lue dans l'adresse).
  hooks: {
    'pages:extend' (pages) {
      const english = pages.map(page => ({
        ...page,
        name: page.name && `${page.name}___en`,
        path: localizePath(page.path, 'en'),
        meta: { ...page.meta, locale: 'en' }
      }))
      pages.push(...english)
    }
  },

  // sitemap.xml et robots.txt sont générés à partir de la liste des tâches (server/routes).
  // /en : point de départ de l'exploration des pages anglaises au moment de la génération.
  nitro: {
    prerender: { routes: ['/', '/en', '/sitemap.xml', '/robots.txt'] }
  },

  app: {
    head: {
      // Langue par défaut ; app.vue la fixe selon l'adresse de la page (fr, ou en sous /en).
      htmlAttrs: { lang: 'fr' },
      title: 'Promptailor',
      meta: [
        { name: 'description', content: 'Générateur de prompts professionnels personnalisables. Professional prompt generator.' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#121417', media: '(prefers-color-scheme: dark)' },
        { property: 'og:site_name', content: 'Promptailor' },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      link: [
        // Favicon : SVG pour les navigateurs récents, .ico (16, 32, 48 px) en secours, icônes d'écran d'accueil.
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        // Police des titres : chargée en priorité, elle sert dès le premier écran.
        { rel: 'preload', href: '/fonts/space-grotesk.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
      ],
      script: [{ innerHTML: THEME_SCRIPT, tagPosition: 'head' }]
    }
  }
})

// https://nuxt.com/docs/api/configuration/nuxt-config

// Applique le thème (clair / sombre) avant le premier affichage, pour éviter le flash blanc.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('pf-theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}})()`

// Adresse publique du site, sans « / » final (ex. : https://promptailor.fr).
// À définir au moment de la mise en ligne : variable d'environnement NUXT_PUBLIC_SITE_URL
// (sur Netlify : Site settings → Environment variables), ou directement ici.
// Tant qu'elle est vide : pas d'URL canonique, pas de sitemap ni d'image de partage absolue.
const SITE_URL = (process.env.NUXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: { siteUrl: SITE_URL }
  },

  // sitemap.xml et robots.txt sont générés à partir de la liste des tâches (server/routes).
  nitro: {
    prerender: { routes: ['/sitemap.xml', '/robots.txt'] }
  },

  app: {
    head: {
      // Langue par défaut des pages pré-rendues ; app.vue la met à jour si l'utilisateur passe en anglais.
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
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        // Police des titres : chargée en priorité, elle sert dès le premier écran.
        { rel: 'preload', href: '/fonts/space-grotesk.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
      ],
      script: [{ innerHTML: THEME_SCRIPT, tagPosition: 'head' }]
    }
  }
})

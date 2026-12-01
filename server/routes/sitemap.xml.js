/**
 * sitemap.xml : l'accueil, chaque tâche, le prompt sur mesure et les mentions légales.
 * Pré-rendu à la génération (voir nitro.prerender dans nuxt.config.ts).
 * Vide tant que l'adresse du site (NUXT_PUBLIC_SITE_URL) n'est pas définie.
 */
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'

export default defineEventHandler(event => {
  const { siteUrl } = useRuntimeConfig(event).public
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')

  const today = new Date().toISOString().slice(0, 10)
  const pages = [
    { path: '/', priority: '1.0' },
    ...DOMAINS.flatMap(d => d.templates).map(t => ({ path: `/prompt/${t.id}`, priority: '0.8' })),
    { path: `/prompt/${CUSTOM_TEMPLATE.id}`, priority: '0.8' },
    { path: '/mentions-legales', priority: '0.2' }
  ]
  const urls = siteUrl
    ? pages.map(p => `  <url>\n    <loc>${siteUrl}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`).join('\n')
    : ''

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})

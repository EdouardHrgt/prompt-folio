/**
 * sitemap.xml : l'accueil, chaque tâche, le prompt sur mesure, le guide et les mentions légales,
 * dans chaque langue (français à la racine, anglais sous /en), avec les correspondances
 * entre versions (xhtml:link hreflang) pour que Google les relie.
 * Pré-rendu à la génération (voir nitro.prerender dans nuxt.config.ts).
 */
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'
import { DEFAULT_LOCALE, LOCALES, localizePath } from '~/utils/locale-routes.js'

export default defineEventHandler(event => {
  const { siteUrl } = useRuntimeConfig(event).public
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')

  const today = new Date().toISOString().slice(0, 10)
  const pages = [
    { path: '/', priority: '1.0' },
    ...DOMAINS.flatMap(d => d.templates).map(t => ({ path: `/prompt/${t.id}`, priority: '0.8' })),
    { path: `/prompt/${CUSTOM_TEMPLATE.id}`, priority: '0.8' },
    { path: '/comment-bien-prompter', priority: '0.7' },
    { path: '/mentions-legales', priority: '0.2' }
  ]

  const alternates = path => [
    ...LOCALES.map(code => `    <xhtml:link rel="alternate" hreflang="${code}" href="${siteUrl}${localizePath(path, code)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${localizePath(path, DEFAULT_LOCALE)}"/>`
  ].join('\n')

  const urls = siteUrl
    ? pages.flatMap(p => LOCALES.map(code => [
        '  <url>',
        `    <loc>${siteUrl}${localizePath(p.path, code)}</loc>`,
        alternates(p.path),
        `    <lastmod>${today}</lastmod>`,
        `    <priority>${p.priority}</priority>`,
        '  </url>'
      ].join('\n'))).join('\n')
    : ''

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
})

/**
 * robots.txt : tout est indexable ; indique le sitemap dès que l'adresse du site est connue.
 */
export default defineEventHandler(event => {
  const { siteUrl } = useRuntimeConfig(event).public
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return ['User-agent: *', 'Allow: /', siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml` : ''].join('\n').trim() + '\n'
})

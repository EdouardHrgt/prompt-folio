/**
 * Balises SEO d'une page : titre, description, URL canonique, Open Graph, Twitter et données structurées.
 *
 *   useSeo(({ abs }) => ({ title, description, path: '/prompt/gp-01', jsonLd: { url: abs('/') } }))
 *
 * La fonction reçoit `abs(path)`, qui rend une URL absolue (ou undefined si l'adresse du site est inconnue).
 *
 * Les URL absolues (canonique, og:url, og:image) n'apparaissent que si l'adresse du site est
 * configurée (NUXT_PUBLIC_SITE_URL, voir nuxt.config.ts).
 */
export function useSeo (input) {
  const { siteUrl } = useRuntimeConfig().public
  const { locale, t } = useLocale()
  const abs = path => (siteUrl ? `${siteUrl}${path}` : undefined)
  const get = () => (typeof input === 'function' ? input({ abs }) : input)

  useSeoMeta({
    title: () => get().title,
    description: () => get().description,
    ogTitle: () => get().title,
    ogDescription: () => get().description,
    ogUrl: () => abs(get().path),
    ogLocale: () => (locale.value === 'en' ? 'en_GB' : 'fr_FR'),
    ogImage: () => abs('/og-image.png'),
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => t('meta.ogImageAlt'),
    twitterTitle: () => get().title,
    twitterDescription: () => get().description,
    twitterImage: () => abs('/og-image.png')
  })

  useHead(() => {
    const { path, jsonLd } = get()
    const canonical = abs(path)
    return {
      link: canonical ? [{ rel: 'canonical', href: canonical }] : [],
      script: jsonLd
        ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(jsonLd) }]
        : []
    }
  })

}

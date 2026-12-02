/**
 * Balises SEO d'une page : titre, description, URL canonique, versions linguistiques (hreflang),
 * Open Graph, Twitter et données structurées.
 *
 *   useSeo(({ abs }) => ({ title, description, path: '/prompt/gp-01', jsonLd: { url: abs('/') } }))
 *
 * `path` est l'adresse française de la page : sa version anglaise (/en/…) en est déduite.
 * La fonction reçoit `abs(path)`, qui rend l'URL absolue dans la langue de la page
 * (ou undefined si l'adresse du site est inconnue).
 */
export function useSeo (input) {
  const { siteUrl } = useRuntimeConfig().public
  const { locale, t } = useLocale()
  const url = path => (siteUrl ? `${siteUrl}${path}` : undefined)
  const abs = path => url(localizePath(path, locale.value))
  const get = () => (typeof input === 'function' ? input({ abs }) : input)
  // Image de partage dans la langue de la page (aperçus Discord, Slack, LinkedIn…)
  const image = () => url(locale.value === 'en' ? '/og-image-en.png' : '/og-image.png')

  useSeoMeta({
    title: () => get().title,
    description: () => get().description,
    ogTitle: () => get().title,
    ogDescription: () => get().description,
    ogUrl: () => abs(get().path),
    ogLocale: () => (locale.value === 'en' ? 'en_GB' : 'fr_FR'),
    ogLocaleAlternate: () => (locale.value === 'en' ? 'fr_FR' : 'en_GB'),
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => t('meta.ogImageAlt'),
    twitterTitle: () => get().title,
    twitterDescription: () => get().description,
    twitterImage: image
  })

  useHead(() => {
    const { path, jsonLd } = get()
    const canonical = abs(path)
    // Versions linguistiques : Google les relie entre elles au lieu d'y voir du contenu dupliqué.
    const alternates = canonical
      ? [
          ...LOCALES.map(code => ({ rel: 'alternate', hreflang: code, href: url(localizePath(path, code)) })),
          { rel: 'alternate', hreflang: 'x-default', href: url(localizePath(path, DEFAULT_LOCALE)) }
        ]
      : []
    return {
      link: canonical ? [{ rel: 'canonical', href: canonical }, ...alternates] : [],
      script: jsonLd
        ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(jsonLd) }]
        : []
    }
  })
}

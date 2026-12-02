/**
 * Langue portée par l'adresse : le français à la racine, l'anglais sous /en.
 *
 *   /                      ↔ /en
 *   /prompt/rd-01          ↔ /en/prompt/rd-01
 *   /mentions-legales      ↔ /en/legal            (adresses traduites, voir EN_PATHS)
 *   /comment-bien-prompter ↔ /en/how-to-write-good-prompts
 *
 * Utilisé à la fois par nuxt.config.ts (création des routes /en au build), par useLocale
 * (langue de la page, liens internes), par useSeo (hreflang) et par le sitemap.
 */
export const LOCALES = ['fr', 'en']
export const DEFAULT_LOCALE = 'fr'

// Adresses françaises dont la version anglaise est traduite (en plus du préfixe /en).
const EN_PATHS = { '/mentions-legales': '/legal', '/comment-bien-prompter': '/how-to-write-good-prompts' }
const FR_PATHS = Object.fromEntries(Object.entries(EN_PATHS).map(([fr, en]) => [en, fr]))

const isEn = path => path === '/en' || path.startsWith('/en/')

/** Langue d'une adresse. */
export function localeFromPath (path = '/') {
  return isEn(path) ? 'en' : 'fr'
}

/**
 * Adresse d'une page dans la langue voulue, depuis son adresse dans n'importe quelle langue.
 * La requête (?…) et l'ancre (#…) sont conservées.
 */
export function localizePath (path, locale) {
  const [, pathname, rest] = String(path).match(/^([^?#]*)(.*)$/)
  // Adresse française de référence
  let base = pathname || '/'
  if (isEn(base)) {
    base = base.slice(3) || '/'
    base = FR_PATHS[base] ?? base
  }
  if (locale !== 'en') return base + rest
  const en = EN_PATHS[base] ?? base
  return (en === '/' ? '/en' : `/en${en}`) + rest
}

import { UI } from '~/locales/ui.js'

/**
 * Langue de la page, déduite de son adresse (français à la racine, anglais sous /en :
 * voir utils/locale-routes.js). Chaque langue a donc ses propres pages pré-rendues,
 * indexables et partageables avec un aperçu dans la bonne langue.
 *
 *   t('clé', { n: 2 })  → texte de l'interface
 *   l({ fr, en })       → texte d'une donnée de template
 *   lp('/prompt/rd-01') → la même adresse dans la langue de la page (lien interne)
 */
export function useLocale () {
  const route = useRoute()
  const locale = computed(() => localeFromPath(route.path))

  function t (key, vars) {
    const text = UI[locale.value]?.[key] ?? UI.fr[key] ?? key
    return vars ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : text
  }

  const l = obj => localize(obj, locale.value)
  const lp = path => localizePath(path, locale.value)

  return { locale, t, l, lp }
}

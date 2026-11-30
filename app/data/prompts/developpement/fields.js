/**
 * Champs partagés du domaine Développement (niveau 2 de la bibliothèque de champs).
 */
import { F } from '../fields.js'

const STACKS = ['JavaScript', 'TypeScript', 'Vue / Nuxt', 'React / Next.js', 'Node.js', 'Python', 'Django', 'PHP / Laravel', 'PHP / Symfony', 'Java / Spring', 'C# / .NET', 'Go', 'Rust', 'SQL']

export const DEV = {
  stack: (o = {}) => F.combobox('STACK', { fr: 'Langage et framework', en: 'Language and framework' }, {
    required: true,
    help: { fr: 'Avec les versions si elles comptent.', en: 'With versions if they matter.' },
    placeholder: { fr: 'Ex. : Nuxt 4, Vue 3, JavaScript', en: 'E.g. Nuxt 4, Vue 3, JavaScript' },
    options: STACKS.map(s => ({ value: s, label: { fr: s, en: s } })),
    ...o
  }),

  code: (key, label, o = {}) => F.code(key, label, {
    placeholder: { fr: 'Collez le code ici.', en: 'Paste the code here.' },
    ...o
  }),

  conventions: (o = {}) => F.textarea('CONVENTIONS', { fr: 'Conventions du projet', en: 'Project conventions' }, {
    advanced: true,
    help: { fr: 'Style, nommage, architecture, règles de lint…', en: 'Style, naming, architecture, lint rules…' },
    ...o
  })
}

/** Règle commune : pas d'API inventée. */
export const noInventedApi = {
  fr: '- N\'invente aucune fonction, option ou API de bibliothèque. En cas de doute sur une version, écris [À VÉRIFIER : …].',
  en: '- Do not invent any library function, option or API. If unsure about a version, write [TO CHECK: …].'
}

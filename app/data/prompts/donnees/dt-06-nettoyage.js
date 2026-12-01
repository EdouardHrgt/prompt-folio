/**
 * DT-06 — Nettoyer des données : doublons, formats, espaces, colonnes à séparer…
 */
import { F } from '../fields.js'
import { DATA, existingFunctionsRule, oldExcelRule, sheetData, toolLanguageRule } from './fields.js'
import { has, modeIs } from '../helpers.js'

const PROBLEMES = [
  ['doublons', 'Doublons', 'Duplicates'],
  ['dates', 'Formats de date mélangés', 'Mixed date formats'],
  ['espaces', 'Espaces en trop', 'Extra spaces'],
  ['casse', 'Majuscules incohérentes', 'Inconsistent capitalisation'],
  ['fusion', 'Cellules fusionnées', 'Merged cells'],
  ['separer', 'Une colonne à séparer', 'A column to split'],
  ['nombres', 'Nombres stockés en texte', 'Numbers stored as text'],
  ['manquants', 'Valeurs manquantes', 'Missing values']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const METHODES = [
  { value: 'formules', label: { fr: 'Formules', en: 'Formulas' }, prompt: { fr: 'avec des formules', en: 'with formulas' } },
  { value: 'outils', label: { fr: 'Outils intégrés / Power Query', en: 'Built-in tools / Power Query' }, prompt: { fr: 'avec les outils intégrés du tableur (Power Query, Supprimer les doublons, Convertir…)', en: 'with the spreadsheet\'s built-in tools (Power Query, Remove duplicates, Text to columns…)' } },
  { value: 'script', label: { fr: 'Script', en: 'Script' }, prompt: { fr: 'avec un script (VBA, Apps Script ou Python)', en: 'with a script (VBA, Apps Script or Python)' } }
]

export default {
  id: 'dt-06',
  domain: 'donnees',
  kinds: ['organiser'],
  icon: 'brush-cleaning',
  version: '1.0.0',
  slug: { fr: 'nettoyer-des-donnees', en: 'clean-data' },
  title: { fr: 'Nettoyer des données', en: 'Clean data' },
  summary: {
    fr: 'Doublons, dates mélangées, espaces, colonnes à séparer : les étapes dans le bon ordre, avec la formule ou l\'action pour chacune.',
    en: 'Duplicates, mixed dates, spaces, columns to split: the steps in the right order, with the formula or action for each.'
  },

  roles: ['expert-tableur', 'analyste-donnees'],
  defaultRole: 'expert-tableur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.multichoice('PROBLEMES_DONNEES', { fr: 'Problèmes constatés', en: 'Problems spotted' }, PROBLEMES, { required: true }),
    F.textarea('PROBLEMES_AUTRES', { fr: 'Précisions', en: 'Details' }, {
      placeholder: { fr: 'Ex. : la colonne B mélange « 15/03/2026 » et « 2026-03-15 » ; séparer « Dupont Marie » en nom et prénom', en: 'E.g. column B mixes "15/03/2026" and "2026-03-15"; split "Smith Mary" into last and first name' }
    }),
    F.choice('segmented', 'METHODE_NETTOYAGE', { fr: 'Méthode', en: 'Method' }, METHODES),
    DATA.outil(),
    DATA.version(),
    DATA.langue(),
    DATA.structure(),
    DATA.extrait()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : rendre mes données propres et fiables, dans un ordre d\'étapes qui ne crée pas de nouvelles erreurs.',
      en: 'Your mission: make my data clean and reliable, in an order of steps that does not create new errors.'
    },
    context: [
      { fr: 'Je veux nettoyer mes données dans {{OUTIL}}, {{METHODE_NETTOYAGE}}.', en: 'I want to clean my data in {{OUTIL}}, {{METHODE_NETTOYAGE}}.' }
    ],
    data: [
      { tag: { fr: 'problemes', en: 'problems' }, items: ['PROBLEMES_DONNEES', 'PROBLEMES_AUTRES'] },
      ...sheetData
    ],
    task: [
      { fr: '1. Repère dans l\'extrait les autres problèmes qu\'il montre.', en: '1. Spot in the sample any other problems it shows.', when: v => Boolean(v.EXTRAIT?.trim()) },
      { fr: '2. Donne les étapes de nettoyage dans le bon ordre, avec pour chacune la formule ou l\'action exacte dans mon outil.', en: '2. Give the cleaning steps in the right order, each with the exact formula or action in my tool.' },
      { fr: '3. Pour les doublons, précise sur quelles colonnes les repérer et lequel garder.', en: '3. For duplicates, say which columns identify them and which to keep.', when: has('PROBLEMES_DONNEES', 'doublons') },
      { fr: '4. Explique comment vérifier le résultat (comptes avant et après, contrôles par sondage).', en: '4. Explain how to check the result (counts before and after, spot checks).' }
    ],
    mode: [
      { fr: '- Uniquement les problèmes décrits ou visibles dans l\'extrait.', en: '- Only the problems described or visible in the sample.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux signaler d\'autres risques de qualité probables, étiquetés [À VÉRIFIER].', en: '- You may flag other likely quality risks, labelled [TO CHECK].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Les étapes numérotées ; formules et scripts dans des blocs de code.', en: 'Numbered steps; formulas and scripts in code blocks.' }
    ],
    constraints: [
      { fr: '- Commence par rappeler de travailler sur une copie du fichier.', en: '- Start by reminding me to work on a copy of the file.' },
      { fr: '- Nettoie dans des colonnes d\'aide plutôt qu\'en écrasant les données d\'origine, puis remplace en valeurs une fois vérifié.', en: '- Clean in helper columns rather than overwriting the original data, then paste as values once checked.' },
      toolLanguageRule,
      existingFunctionsRule,
      oldExcelRule
    ],
    quality: [
      { fr: '- [ ] Aucune étape ne détruit de données sans copie préalable.', en: '- [ ] No step destroys data without a prior copy.' },
      { fr: '- [ ] L\'ordre des étapes évite de recréer un problème déjà traité.', en: '- [ ] The step order avoids recreating a problem already fixed.' }
    ]
  }
}

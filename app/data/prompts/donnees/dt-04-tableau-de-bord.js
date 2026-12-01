/**
 * DT-04 — Concevoir un tableau de bord ou un modèle de tableur (budget, suivi, planning).
 */
import { F } from '../fields.js'
import { DATA, existingFunctionsRule, oldExcelRule, renderStructure, toolLanguageRule } from './fields.js'
import { filled, is, modeIs } from '../helpers.js'

const TYPES = [
  {
    value: 'dashboard',
    label: { fr: 'Tableau de bord', en: 'Dashboard' },
    hint: { fr: 'Suivre des indicateurs et les présenter', en: 'Track indicators and present them' },
    prompt: { fr: 'un tableau de bord', en: 'a dashboard' }
  },
  {
    value: 'modele',
    label: { fr: 'Modèle de saisie', en: 'Data-entry template' },
    hint: { fr: 'Budget, suivi, planning, inventaire…', en: 'Budget, tracker, schedule, inventory…' },
    prompt: { fr: 'un modèle de tableur pour saisir et suivre des informations', en: 'a spreadsheet template to enter and track information' }
  }
]

const FREQUENCES = [
  { value: 'quotidienne', label: { fr: 'Quotidienne', en: 'Daily' }, prompt: { fr: 'chaque jour', en: 'daily' } },
  { value: 'hebdomadaire', label: { fr: 'Hebdomadaire', en: 'Weekly' }, prompt: { fr: 'chaque semaine', en: 'weekly' } },
  { value: 'mensuelle', label: { fr: 'Mensuelle', en: 'Monthly' }, prompt: { fr: 'chaque mois', en: 'monthly' } }
]

const dashboard = is('TYPE_CLASSEUR', 'dashboard')

export default {
  id: 'dt-04',
  domain: 'donnees',
  kinds: ['organiser', 'analyser'],
  icon: 'layout-dashboard',
  version: '1.0.0',
  slug: { fr: 'concevoir-un-tableau-de-bord', en: 'design-a-dashboard' },
  title: { fr: 'Concevoir un tableau de bord ou un modèle', en: 'Design a dashboard or template' },
  summary: {
    fr: 'Onglets, structure des tables, formules clés, graphiques, listes déroulantes et procédure de mise à jour : un classeur prêt à construire.',
    en: 'Tabs, table structure, key formulas, charts, drop-down lists and update procedure: a workbook ready to build.'
  },

  roles: ['consultant-pilotage', 'expert-tableur', 'analyste-donnees'],
  defaultRole: 'consultant-pilotage',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: true, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'TYPE_CLASSEUR', { fr: 'Ce que vous voulez construire', en: 'What you want to build' }, TYPES),
    F.textarea('OBJECTIF_CLASSEUR', { fr: 'Objectif et utilisateurs', en: 'Goal and users' }, {
      required: true,
      placeholder: { fr: 'Ex. : suivre les ventes mensuelles par région, lu par la direction chaque lundi', en: 'E.g. track monthly sales by region, read by management every Monday' }
    }),
    F.tags('INDICATEURS', { fr: 'Indicateurs à suivre', en: 'Indicators to track' }, {
      showIf: dashboard,
      placeholder: { fr: 'Ex. : chiffre d\'affaires, marge, nombre de commandes', en: 'E.g. revenue, margin, number of orders' }
    }),
    F.textarea('SOURCES_DONNEES', { fr: 'D\'où viennent les données', en: 'Where the data comes from' }, {
      placeholder: { fr: 'Ex. : export CSV du logiciel de caisse, saisie manuelle des dépenses', en: 'E.g. CSV export from the till software, manual entry of expenses' }
    }),
    F.choice('chips', 'FREQUENCE_MAJ', { fr: 'Mise à jour', en: 'Update frequency' }, FREQUENCES, { default: 'hebdomadaire' }),
    DATA.outil(),
    DATA.version(),
    DATA.langue(),
    DATA.structure({ label: { fr: 'Données existantes (facultatif)', en: 'Existing data (optional)' } })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : concevoir un classeur simple à tenir à jour, où chaque élément sert une décision ou un besoin réel.',
      en: 'Your mission: design a workbook that is easy to keep up to date, where every element serves a real decision or need.'
    },
    context: [
      { fr: 'Je veux construire {{TYPE_CLASSEUR}} dans {{OUTIL}}, mis à jour {{FREQUENCE_MAJ}}.', en: 'I want to build {{TYPE_CLASSEUR}} in {{OUTIL}}, updated {{FREQUENCE_MAJ}}.' }
    ],
    data: [
      { tag: { fr: 'besoin', en: 'need' }, items: ['OBJECTIF_CLASSEUR', 'INDICATEURS', 'SOURCES_DONNEES'] },
      { tag: { fr: 'outil', en: 'tool' }, items: ['VERSION_EXCEL', 'LANGUE_OUTIL'] },
      { tag: { fr: 'structure', en: 'structure' }, items: [{ key: 'STRUCTURE', render: renderStructure }] }
    ],
    task: [
      { fr: '1. Propose l\'architecture des onglets (données brutes, calculs, affichage) et le rôle de chacun.', en: '1. Propose the tab architecture (raw data, calculations, display) and the role of each.' },
      { fr: '2. Détaille la structure de chaque table : colonnes, types, exemple de ligne.', en: '2. Detail each table\'s structure: columns, types, a sample row.' },
      { fr: '3. Donne les formules clés, prêtes à coller.', en: '3. Give the key formulas, ready to paste.' },
      { fr: '4. Pour chaque indicateur, le graphique adapté et l\'emplacement sur l\'onglet d\'affichage.', en: '4. For each indicator, the right chart and its place on the display tab.', when: dashboard },
      { fr: '4. Prévois les totaux, les sous-totaux et une vue récapitulative.', en: '4. Plan the totals, subtotals and a summary view.', when: is('TYPE_CLASSEUR', 'modele') },
      { fr: '5. Liste les listes déroulantes et les règles de validation qui évitent les erreurs de saisie.', en: '5. List the drop-down lists and validation rules that prevent entry mistakes.' },
      { fr: '6. Propose la mise en forme conditionnelle utile (alertes, seuils).', en: '6. Suggest useful conditional formatting (alerts, thresholds).' },
      { fr: '7. Termine par la procédure de mise à jour en 5 étapes au maximum.', en: '7. End with the update procedure in 5 steps at most.' }
    ],
    mode: [
      { fr: '- Uniquement les indicateurs et les données décrits.', en: '- Only the indicators and data described.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux proposer un indicateur ou un onglet de plus s\'il est vraiment utile, étiqueté [SUGGESTION].', en: '- You may suggest one more indicator or tab if truly useful, labelled [SUGGESTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Une section par étape ; les structures de tables en tableaux Markdown ; les formules dans des blocs de code.', en: 'One section per step; table structures as Markdown tables; formulas in code blocks.' }
    ],
    constraints: [
      toolLanguageRule,
      existingFunctionsRule,
      oldExcelRule,
      { fr: '- Sépare toujours les données brutes des calculs : on ne tape jamais de valeur dans une cellule de calcul.', en: '- Always separate raw data from calculations: never type a value into a calculation cell.' },
      { fr: '- Utilise des tableaux structurés (plages nommées) plutôt que des plages fixes, pour que tout suive l\'ajout de lignes.', en: '- Use structured tables (named ranges) rather than fixed ranges, so everything follows when rows are added.' },
      { fr: '- 6 indicateurs au maximum sur l\'écran principal.', en: '- 6 indicators at most on the main screen.', when: dashboard },
      { fr: '- Les données existantes indiquées sont à reprendre telles quelles.', en: '- The existing data given must be reused as is.', when: filled('STRUCTURE') }
    ],
    quality: [
      { fr: '- [ ] Chaque indicateur affiché a sa formule et sa source.', en: '- [ ] Every indicator shown has its formula and source.', when: dashboard },
      { fr: '- [ ] La mise à jour ne demande aucune modification de formule.', en: '- [ ] Updating requires no formula change.' }
    ]
  }
}

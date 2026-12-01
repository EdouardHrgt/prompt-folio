/**
 * DT-03 — Analyser un tableau de données : l'IA analyse les données collées, ou guide l'analyse dans l'outil.
 */
import { F } from '../fields.js'
import { DATA, existingFunctionsRule, noFakeData, oldExcelRule, sheetData, toolLanguageRule } from './fields.js'
import { all, filled, is, missing, modeIs } from '../helpers.js'

const APPROCHES = [
  {
    value: 'analyser',
    label: { fr: 'Analyser les données collées', en: 'Analyse the pasted data' },
    hint: { fr: 'L\'IA calcule et répond à vos questions', en: 'The AI computes and answers your questions' },
    prompt: { fr: 'analyser les données de <structure>', en: 'analyse the data in <structure>' }
  },
  {
    value: 'guider',
    label: { fr: 'Me guider pour analyser moi-même', en: 'Guide me to analyse it myself' },
    hint: { fr: 'Formules, tableaux croisés, étapes dans votre outil', en: 'Formulas, pivot tables, steps in your tool' },
    prompt: { fr: 'savoir comment analyser moi-même ces données dans mon tableur', en: 'learn how to analyse this data myself in my spreadsheet' }
  }
]

const analyser = is('APPROCHE', 'analyser')
const guider = is('APPROCHE', 'guider')

export default {
  id: 'dt-03',
  domain: 'donnees',
  kinds: ['analyser'],
  icon: 'chart-spline',
  version: '1.0.0',
  slug: { fr: 'analyser-un-tableau', en: 'analyse-a-table' },
  title: { fr: 'Analyser un tableau de données', en: 'Analyse a data table' },
  summary: {
    fr: 'Réponses à vos questions, tendances, anomalies et graphiques conseillés, avec chaque calcul montré pour être revérifié.',
    en: 'Answers to your questions, trends, anomalies and suggested charts, with every calculation shown so it can be checked.'
  },

  roles: ['analyste-donnees', 'expert-tableur', 'consultant-pilotage'],
  defaultRole: 'analyste-donnees',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE', 'TABLEAU'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: true, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'APPROCHE', { fr: 'Ce que l\'IA doit faire', en: 'What the AI should do' }, APPROCHES),
    F.textarea('QUESTIONS_DONNEES', { fr: 'Les questions auxquelles répondre', en: 'The questions to answer' }, {
      required: true,
      placeholder: { fr: 'Ex. : quels produits progressent ? y a-t-il un effet saison ? quelle région décroche ?', en: 'E.g. which products are growing? is there a seasonal effect? which region is falling behind?' }
    }),
    DATA.outil(),
    DATA.version(),
    DATA.langue(),
    DATA.structure(),
    DATA.extrait({
      required: true,
      showIf: analyser,
      label: { fr: 'Les données', en: 'The data' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : répondre à mes questions avec des chiffres justes et vérifiables, en séparant clairement ce que montrent les données de ce que tu en interprètes.',
      en: 'Your mission: answer my questions with accurate, checkable figures, clearly separating what the data shows from your interpretation.'
    },
    context: [
      { fr: 'Je veux {{APPROCHE}}.', en: 'I want to {{APPROCHE}}.' }
    ],
    data: [
      { tag: { fr: 'questions', en: 'questions' }, items: [{ key: 'QUESTIONS_DONNEES', render: text => text.trim() }] },
      ...sheetData
    ],
    task: [
      { fr: '1. Décris les données : période couverte, nombre de lignes, valeurs manquantes ou suspectes.', en: '1. Describe the data: period covered, number of rows, missing or suspicious values.', when: analyser },
      { fr: '2. Réponds à chaque question, dans l\'ordre, avec les chiffres qui la justifient.', en: '2. Answer each question, in order, with the figures that support it.', when: analyser },
      { fr: '3. Signale les tendances et les anomalies que je n\'ai pas demandées mais qui comptent.', en: '3. Point out trends and anomalies I did not ask about but that matter.', when: analyser },
      { fr: '4. Pour chaque chiffre clé, donne la formule qui permet de le revérifier dans mon tableur.', en: '4. For each key figure, give the formula to check it in my spreadsheet.', when: analyser },
      { fr: '1. Pour chaque question, indique la méthode : formule, tableau croisé dynamique ou filtre, avec les étapes dans mon outil.', en: '1. For each question, give the method: formula, pivot table or filter, with the steps in my tool.', when: guider },
      { fr: '2. Donne les formules prêtes à coller.', en: '2. Give the formulas ready to paste.', when: guider },
      { fr: '3. Explique comment lire le résultat et quoi vérifier avant de conclure.', en: '3. Explain how to read the result and what to check before concluding.', when: guider },
      { fr: '5. Conseille un graphique par message clé : le type de graphique et pourquoi.', en: '5. Suggest one chart per key message: the chart type and why.' },
      { fr: '6. Termine par les limites de l\'analyse et les données qu\'il faudrait en plus.', en: '6. End with the limits of the analysis and the extra data that would help.' }
    ],
    mode: [
      { fr: '- Uniquement ce que montrent les données ; aucune explication causale non étayée.', en: '- Only what the data shows; no unsupported causal explanation.', when: modeIs('FACTUEL') },
      {
        fr: '- Chiffres strictement issus des données ; tes interprétations (causes possibles, par exemple) sont étiquetées [HYPOTHÈSE].',
        en: '- Figures strictly from the data; your interpretations (possible causes, for example) are labelled [ASSUMPTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Commence par 3 lignes de synthèse ; puis une section par question.', en: 'Start with a 3-line summary; then one section per question.', when: is('FORMAT', 'TEXTE') },
      { fr: 'Commence par 3 lignes de synthèse ; puis un tableau | Question | Réponse | Chiffres clés | Formule de vérification |.', en: 'Start with a 3-line summary; then a table | Question | Answer | Key figures | Check formula |.', when: is('FORMAT', 'TABLEAU') }
    ],
    constraints: [
      {
        fr: '- Montre chaque calcul. Si tu disposes d\'un outil d\'exécution de code, utilise-le pour les calculs plutôt que de calculer de tête.',
        en: '- Show every calculation. If you have a code execution tool, use it for calculations rather than computing mentally.',
        when: analyser
      },
      { fr: '- Si l\'extrait est partiel, dis clairement que les résultats ne valent que pour ces lignes.', en: '- If the sample is partial, say clearly that the results only hold for those rows.', when: analyser },
      { fr: '- Les données ne sont pas fournies : n\'avance aucun chiffre, explique seulement la méthode.', en: '- The data is not provided: state no figures, only explain the method.', when: all(guider, missing('EXTRAIT')) },
      { ...toolLanguageRule, when: v => guider(v) || filled('EXTRAIT')(v) },
      existingFunctionsRule,
      oldExcelRule,
      noFakeData
    ],
    quality: [
      { fr: '- [ ] Chaque chiffre clé est accompagné de sa formule de vérification.', en: '- [ ] Every key figure comes with its check formula.', when: analyser },
      { fr: '- [ ] Les faits et les interprétations sont séparés.', en: '- [ ] Facts and interpretations are kept separate.' }
    ]
  }
}

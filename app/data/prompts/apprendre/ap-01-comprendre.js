/**
 * AP-01 — Comprendre une notion : explication en 3 niveaux, analogie, exemple, erreurs fréquentes, vérification.
 */
import { F } from '../fields.js'
import { accuracyRule, homeworkRule, LEARN, learnerFields, levelRule } from './fields.js'
import { filled, has, modeIs } from '../helpers.js'

const APPROCHES = [
  ['analogie', 'Analogie de la vie courante', 'Everyday analogy'],
  ['chiffre', 'Exemple chiffré', 'Worked numeric example'],
  ['schema', 'Schéma décrit', 'Described diagram'],
  ['etapes', 'Étape par étape', 'Step by step'],
  ['metier', 'Avec un exemple de mon métier', 'With an example from my job']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

export default {
  id: 'ap-01',
  domain: 'apprendre',
  kinds: ['analyser'],
  icon: 'brain',
  version: '1.0.0',
  slug: { fr: 'comprendre-une-notion', en: 'understand-a-concept' },
  title: { fr: 'Comprendre une notion', en: 'Understand a concept' },
  summary: {
    fr: 'Une explication à votre niveau, en trois temps, avec une analogie, un exemple travaillé et 3 questions pour vérifier que c\'est acquis.',
    en: 'An explanation at your level, in three steps, with an analogy, a worked example and 3 questions to check it has sunk in.'
  },

  roles: ['professeur', 'tuteur'],
  defaultRole: 'professeur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    LEARN.sujet(),
    ...learnerFields(),
    F.textarea('BLOCAGE', { fr: 'Ce qui bloque', en: 'What you are stuck on' }, {
      promptLabel: { fr: 'Ce qui me bloque', en: 'What I am stuck on' },
      placeholder: { fr: 'Ex. : je ne comprends pas pourquoi on divise par n−1 dans la variance', en: 'E.g. I don\'t get why we divide by n−1 in the variance' }
    }),
    F.text('ACQUIS', { fr: 'Ce que vous savez déjà', en: 'What you already know' }, {
      promptLabel: { fr: 'Ce que je sais déjà', en: 'What I already know' },
      placeholder: { fr: 'Ex. : la moyenne, les puissances', en: 'E.g. the mean, powers' }
    }),
    F.multichoice('APPROCHES', { fr: 'Comment l\'expliquer', en: 'How to explain it' }, APPROCHES),
    F.text('METIER', { fr: 'Votre métier', en: 'Your job' }, {
      showIf: has('APPROCHES', 'metier'),
      promptLabel: { fr: 'Mon métier', en: 'My job' },
      placeholder: { fr: 'Ex. : boulangère', en: 'E.g. baker' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : me faire vraiment comprendre cette notion, pas seulement me la définir.',
      en: 'Your mission: make me truly understand this concept, not just define it.'
    },
    context: [{ fr: 'Je veux comprendre : {{SUJET_APP}}.', en: 'I want to understand: {{SUJET_APP}}.' }],
    data: [
      { tag: { fr: 'apprenant', en: 'learner' }, items: ['NIVEAU_APP', 'CONTEXTE_APP', 'CLASSE', 'ACQUIS', 'METIER'] },
      { tag: { fr: 'blocage', en: 'sticking_point' }, items: ['BLOCAGE', 'APPROCHES'] }
    ],
    task: [
      { fr: '1. Explique la notion en une phrase, puis simplement en un paragraphe, puis en détail.', en: '1. Explain the concept in one sentence, then simply in one paragraph, then in detail.' },
      { fr: '2. Réponds précisément à ce qui me bloque.', en: '2. Answer precisely what I am stuck on.', when: filled('BLOCAGE') },
      { fr: '3. Utilise les approches demandées : {{APPROCHES}}.', en: '3. Use the requested approaches: {{APPROCHES}}.', when: filled('APPROCHES') },
      { fr: '3. Donne une analogie de la vie courante et un exemple travaillé.', en: '3. Give an everyday analogy and a worked example.', when: v => !filled('APPROCHES')(v) },
      { fr: '4. Liste les 3 erreurs ou confusions les plus fréquentes sur cette notion.', en: '4. List the 3 most common mistakes or confusions about this concept.' },
      { fr: '5. Termine par 3 questions pour vérifier que j\'ai compris ; les réponses sont regroupées tout à la fin, sous le titre « Réponses ».', en: '5. End with 3 questions to check I understood; the answers are grouped at the very end, under the heading "Answers".' }
    ],
    mode: [
      { fr: '- Uniquement des connaissances établies sur la notion.', en: '- Only established knowledge about the concept.', when: modeIs('FACTUEL') },
      { fr: '- Connaissances établies ; tu peux ajouter un prolongement ou un lien avec une autre notion, étiqueté [POUR ALLER PLUS LOIN].', en: '- Established knowledge; you may add an extension or link to another concept, labelled [GOING FURTHER].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Des sections titrées dans l\'ordre de la tâche ; formules en texte simple ; paragraphes courts.', en: 'Titled sections in task order; formulas in plain text; short paragraphs.' }
    ],
    constraints: [
      accuracyRule,
      levelRule,
      homeworkRule,
      { fr: '- Signale quand une analogie simplifie au point de devenir inexacte.', en: '- Flag when an analogy simplifies to the point of being inaccurate.' }
    ],
    quality: [
      { fr: '- [ ] Un débutant du niveau indiqué peut suivre sans chercher ailleurs.', en: '- [ ] A beginner at the stated level can follow without looking elsewhere.' },
      { fr: '- [ ] Les réponses aux questions de vérification ne sont pas visibles avant la fin.', en: '- [ ] The check-question answers are not visible before the end.' }
    ]
  }
}

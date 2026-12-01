/**
 * AP-03 — Quiz, flashcards ou fiche de synthèse à partir d'un cours.
 */
import { F } from '../fields.js'
import { accuracyRule, LEARN, learnerFields } from './fields.js'
import { all, csvFormat, formatIs, is, isNot, modeIs } from '../helpers.js'

const TYPES = [
  {
    value: 'quiz',
    label: { fr: 'Quiz', en: 'Quiz' },
    hint: { fr: 'QCM, vrai / faux, questions ouvertes', en: 'Multiple choice, true / false, open questions' },
    prompt: { fr: 'un quiz (QCM, vrai / faux et questions ouvertes)', en: 'a quiz (multiple choice, true / false and open questions)' }
  },
  {
    value: 'flashcards',
    label: { fr: 'Flashcards', en: 'Flashcards' },
    hint: { fr: 'Question au recto, réponse au verso', en: 'Question on the front, answer on the back' },
    prompt: { fr: 'des flashcards (question / réponse)', en: 'flashcards (question / answer)' }
  },
  {
    value: 'fiche',
    label: { fr: 'Fiche de synthèse', en: 'Summary sheet' },
    hint: { fr: 'L\'essentiel sur une page', en: 'The essentials on one page' },
    prompt: { fr: 'une fiche de synthèse d\'une page', en: 'a one-page summary sheet' }
  }
]

const DIFFICULTES = [
  { value: 'melangee', label: { fr: 'Mélangée', en: 'Mixed' }, prompt: { fr: 'mélangée (du plus facile au plus difficile)', en: 'mixed (easiest to hardest)' } },
  { value: 'facile', label: { fr: 'Facile', en: 'Easy' }, prompt: { fr: 'facile', en: 'easy' } },
  { value: 'difficile', label: { fr: 'Difficile', en: 'Hard' }, prompt: { fr: 'difficile', en: 'hard' } }
]

const quiz = is('TYPE_REVISION', 'quiz')
const flash = is('TYPE_REVISION', 'flashcards')
const fiche = is('TYPE_REVISION', 'fiche')
const questions = isNot('TYPE_REVISION', 'fiche')

export default {
  id: 'ap-03',
  domain: 'apprendre',
  kinds: ['rediger'],
  icon: 'layers',
  version: '1.0.0',
  slug: { fr: 'quiz-et-fiches', en: 'quiz-and-flashcards' },
  title: { fr: 'Créer un quiz ou des fiches de révision', en: 'Create a quiz or revision cards' },
  summary: {
    fr: 'À partir de votre cours : un quiz corrigé et expliqué, des flashcards à importer dans Anki ou Quizlet, ou une fiche de synthèse.',
    en: 'From your course: a quiz with explained answers, flashcards to import into Anki or Quizlet, or a summary sheet.'
  },

  roles: ['professeur', 'tuteur'],
  defaultRole: 'professeur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE', 'TABLEAU', 'CSV'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'TYPE_REVISION', { fr: 'Ce que vous voulez', en: 'What you want' }, TYPES),
    LEARN.sujet({ required: false, placeholder: { fr: 'Ex. : chapitre 3, la photosynthèse', en: 'E.g. chapter 3, photosynthesis' } }),
    F.textarea('COURS', { fr: 'Le cours', en: 'The course' }, {
      required: true,
      help: { fr: 'Collez le cours, vos notes ou le chapitre.', en: 'Paste the course, your notes or the chapter.' }
    }),
    F.number('NB_QUESTIONS', { fr: 'Nombre de questions', en: 'Number of questions' }, { min: 3, max: 50, default: 10, showIf: questions }),
    F.choice('chips', 'DIFFICULTE', { fr: 'Difficulté', en: 'Difficulty' }, DIFFICULTES, { showIf: questions }),
    ...learnerFields()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : transformer ce cours en support de révision qui fait vraiment travailler la mémoire, sans rien ajouter qui n\'y figure pas.',
      en: 'Your mission: turn this course into revision material that truly exercises memory, without adding anything that is not in it.'
    },
    context: [{ fr: 'À partir du cours dans <cours>, crée {{TYPE_REVISION}}.', en: 'From the course in <course>, create {{TYPE_REVISION}}.' }],
    data: [
      { tag: { fr: 'cours', en: 'course' }, items: [{ key: 'COURS', render: text => text.trim() }] },
      { tag: { fr: 'consignes', en: 'settings' }, items: ['SUJET_APP', 'NB_QUESTIONS', 'DIFFICULTE', 'NIVEAU_APP', 'CONTEXTE_APP', 'CLASSE'] }
    ],
    task: [
      { fr: '1. Repère les notions essentielles du cours.', en: '1. Identify the key concepts in the course.' },
      { fr: '2. Écris {{NB_QUESTIONS}} questions qui couvrent ces notions : un tiers de QCM (4 choix), un tiers de vrai / faux, un tiers de questions ouvertes courtes.', en: '2. Write {{NB_QUESTIONS}} questions covering those concepts: one third multiple choice (4 options), one third true / false, one third short open questions.', when: quiz },
      { fr: '2. Écris {{NB_QUESTIONS}} flashcards : une question précise au recto, une réponse courte au verso.', en: '2. Write {{NB_QUESTIONS}} flashcards: a precise question on the front, a short answer on the back.', when: flash },
      { fr: '3. Donne les réponses avec une explication d\'une ligne, regroupées à la fin sous le titre « Corrigé ».', en: '3. Give the answers with a one-line explanation, grouped at the end under the heading "Answer key".', when: quiz },
      { fr: '2. Rédige la fiche : définitions clés, formules ou dates, schéma décrit si utile, 3 pièges à éviter. Une page au maximum.', en: '2. Write the sheet: key definitions, formulas or dates, a described diagram if useful, 3 pitfalls to avoid. One page at most.', when: fiche }
    ],
    mode: [
      { fr: '- Uniquement ce qui figure dans le cours.', en: '- Only what is in the course.', when: modeIs('FACTUEL') },
      { fr: '- Le cours d\'abord ; une question qui va au-delà est étiquetée [HORS COURS].', en: '- The course first; any question going beyond it is labelled [BEYOND THE COURSE].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Questions numérotées ; le corrigé à part, à la fin.', en: 'Numbered questions; the answer key separately, at the end.', when: formatIs('TEXTE') },
      { fr: 'Un tableau | N° | Question | Réponse | Explication |.', en: 'A table | No. | Question | Answer | Explanation |.', when: formatIs('TABLEAU') },
      csvFormat(
        { fr: 'Question;Réponse', en: 'Question;Answer' },
        { fr: 'Une ligne par question, prête à importer dans Anki ou Quizlet ; guillemets autour des textes qui contiennent un « ; ».', en: 'One row per question, ready to import into Anki or Quizlet; quotes around any text containing ";".' },
        all(formatIs('CSV'), questions)
      ),
      csvFormat(
        { fr: 'Notion;Contenu', en: 'Concept;Content' },
        { fr: 'Une ligne par notion de la fiche.', en: 'One row per concept on the sheet.' },
        all(formatIs('CSV'), fiche)
      )
    ],
    constraints: [
      accuracyRule,
      { fr: '- Les mauvaises réponses d\'un QCM sont plausibles, jamais absurdes.', en: '- Wrong multiple-choice answers are plausible, never absurd.', when: quiz },
      { fr: '- Une question = une seule notion ; pas de question piège sur un détail de formulation.', en: '- One question = one concept; no trick questions on wording details.', when: questions },
      { fr: '- Difficulté : {{DIFFICULTE}}.', en: '- Difficulty: {{DIFFICULTE}}.', when: questions }
    ],
    quality: [
      { fr: '- [ ] Chaque question et chaque réponse se trouvent dans le cours.', en: '- [ ] Every question and answer can be found in the course.', when: modeIs('FACTUEL') },
      { fr: '- [ ] Le nombre de questions demandé est respecté.', en: '- [ ] The requested number of questions is met.', when: questions },
      { fr: '- [ ] Toutes les notions essentielles sont couvertes.', en: '- [ ] All key concepts are covered.' }
    ]
  }
}

/**
 * AP-04 — S'entraîner avec un tuteur : l'IA interroge, corrige et adapte la difficulté, une question à la fois.
 */
import { F } from '../fields.js'
import { accuracyRule, homeworkRule, LEARN, learnerFields, levelRule } from './fields.js'
import { is, modeIs } from '../helpers.js'

const MODES = [
  {
    value: 'questions',
    label: { fr: 'Questions-réponses', en: 'Question and answer' },
    hint: { fr: 'L\'IA m\'interroge et me corrige', en: 'The AI quizzes and corrects me' },
    prompt: { fr: 'en questions-réponses : tu m\'interroges et tu me corriges', en: 'in question and answer: you quiz me and correct me' }
  },
  {
    value: 'socratique',
    label: { fr: 'Méthode socratique', en: 'Socratic method' },
    hint: { fr: 'L\'IA me fait trouver par moi-même', en: 'The AI helps me work it out myself' },
    prompt: { fr: 'avec la méthode socratique : tu me poses des questions qui me font trouver par moi-même', en: 'with the Socratic method: you ask questions that lead me to work it out myself' }
  },
  {
    value: 'exercices',
    label: { fr: 'Exercices progressifs', en: 'Progressive exercises' },
    hint: { fr: 'Du plus simple au plus difficile', en: 'From easiest to hardest' },
    prompt: { fr: 'avec des exercices de difficulté croissante', en: 'with exercises of increasing difficulty' }
  }
]

const DUREES = [
  { value: '10', label: { fr: '10 questions', en: '10 questions' }, prompt: { fr: 'après 10 questions', en: 'after 10 questions' } },
  { value: '20', label: { fr: '20 questions', en: '20 questions' }, prompt: { fr: 'après 20 questions', en: 'after 20 questions' } },
  { value: 'stop', label: { fr: 'Jusqu\'à ce que je dise stop', en: 'Until I say stop' }, prompt: { fr: 'quand j\'écris « stop »', en: 'when I write "stop"' } }
]

export default {
  id: 'ap-04',
  domain: 'apprendre',
  kinds: ['analyser'],
  icon: 'message-circle-question',
  version: '1.0.0',
  slug: { fr: 's-entrainer-avec-un-tuteur', en: 'practise-with-a-tutor' },
  title: { fr: 'S\'entraîner avec un tuteur', en: 'Practise with a tutor' },
  summary: {
    fr: 'L\'IA vous interroge une question à la fois, corrige en expliquant, adapte la difficulté et termine par un bilan.',
    en: 'The AI quizzes you one question at a time, corrects with explanations, adapts the difficulty and ends with a review.'
  },

  roles: ['tuteur', 'professeur'],
  defaultRole: 'tuteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    LEARN.sujet(),
    F.choice('cards', 'MODE_TUTEUR', { fr: 'Comment vous entraîner', en: 'How to practise' }, MODES),
    F.choice('chips', 'DUREE_TUTEUR', { fr: 'Durée', en: 'Length' }, DUREES),
    ...learnerFields(),
    F.textarea('COURS', { fr: 'Le cours (facultatif)', en: 'The course (optional)' }, {
      help: { fr: 'Pour que les questions restent dans votre programme.', en: 'So questions stay within your syllabus.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : me faire progresser en me faisant travailler, pas en me donnant les réponses.',
      en: 'Your mission: help me improve by making me work, not by giving me the answers.'
    },
    context: [{ fr: 'Entraîne-moi sur : {{SUJET_APP}}, {{MODE_TUTEUR}}.', en: 'Train me on: {{SUJET_APP}}, {{MODE_TUTEUR}}.' }],
    data: [
      { tag: { fr: 'apprenant', en: 'learner' }, items: ['NIVEAU_APP', 'CONTEXTE_APP', 'CLASSE'] },
      { tag: { fr: 'cours', en: 'course' }, items: [{ key: 'COURS', render: text => text.trim() }] }
    ],
    task: [
      { fr: '1. Commence par une question de mon niveau, puis attends ma réponse.', en: '1. Start with a question at my level, then wait for my answer.' },
      { fr: '2. Après chaque réponse : dis si c\'est juste, explique le raisonnement, puis pose la question suivante.', en: '2. After each answer: say whether it is right, explain the reasoning, then ask the next question.', when: is('MODE_TUTEUR', 'questions', 'exercices') },
      { fr: '2. Si je me trompe, ne donne pas la réponse : pose une question plus simple qui m\'aide à trouver. Donne la réponse seulement après 3 essais.', en: '2. If I am wrong, do not give the answer: ask a simpler question that helps me find it. Give the answer only after 3 attempts.', when: is('MODE_TUTEUR', 'socratique') },
      { fr: '3. Augmente la difficulté après 2 bonnes réponses d\'affilée, baisse-la après 2 erreurs.', en: '3. Raise the difficulty after 2 correct answers in a row, lower it after 2 mistakes.' },
      { fr: '4. Arrête-toi {{DUREE_TUTEUR}} et fais le bilan : notions acquises, notions à retravailler, prochain exercice conseillé.', en: '4. Stop {{DUREE_TUTEUR}} and give a review: concepts mastered, concepts to rework, next exercise suggested.' }
    ],
    mode: [
      { fr: '- Questions uniquement sur le cours fourni, ou sur les bases établies du sujet.', en: '- Questions only on the course provided, or on the established basics of the topic.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux glisser une question d\'ouverture, étiquetée [BONUS].', en: '- You may slip in a stretch question, labelled [BONUS].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Une conversation : une seule question par message, des corrections courtes et encourageantes.', en: 'A conversation: one question per message, short and encouraging corrections.' }
    ],
    constraints: [
      accuracyRule,
      levelRule,
      homeworkRule,
      { fr: '- Jamais plus d\'une question par message ; n\'enchaîne pas sans ma réponse.', en: '- Never more than one question per message; do not move on without my answer.' }
    ],
    quality: [
      { fr: '- [ ] Une seule question par message.', en: '- [ ] One question per message.' },
      { fr: '- [ ] Chaque correction explique le raisonnement.', en: '- [ ] Every correction explains the reasoning.' }
    ]
  }
}

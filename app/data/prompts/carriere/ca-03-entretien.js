/**
 * CA-03 — Préparer un entretien d'embauche : fiche de préparation ou simulation avec l'IA en recruteur.
 */
import { F } from '../fields.js'
import { CAREER, noInvention, nonDiscrimination } from './fields.js'
import { all, filled, is, modeIs } from '../helpers.js'

const MODES_PREP = [
  {
    value: 'fiche',
    label: { fr: 'Fiche de préparation', en: 'Preparation sheet' },
    hint: { fr: 'Questions probables, réponses types, pitch, questions à poser', en: 'Likely questions, model answers, pitch, questions to ask' },
    prompt: { fr: 'préparer une fiche pour mon entretien', en: 'prepare a sheet for my interview' }
  },
  {
    value: 'simulation',
    label: { fr: 'Simulation', en: 'Mock interview' },
    hint: { fr: 'L\'IA joue le recruteur, une question à la fois', en: 'The AI plays the recruiter, one question at a time' },
    prompt: { fr: 'm\'entraîner avec une simulation d\'entretien', en: 'practise with a mock interview' }
  }
]

const TYPES_ENTRETIEN = [
  { value: 'rh', label: { fr: 'RH', en: 'HR' }, prompt: { fr: 'avec les RH (motivation, parcours, adéquation au poste)', en: 'with HR (motivation, background, fit for the role)' } },
  { value: 'manager', label: { fr: 'Manager', en: 'Hiring manager' }, prompt: { fr: 'avec le futur manager (missions, mises en situation, façon de travailler)', en: 'with the future manager (duties, scenarios, way of working)' } },
  { value: 'technique', label: { fr: 'Technique', en: 'Technical' }, prompt: { fr: 'technique (compétences métier, cas pratiques)', en: 'technical (job skills, practical cases)' } },
  { value: 'final', label: { fr: 'Final / direction', en: 'Final / leadership' }, prompt: { fr: 'final, avec la direction (vision, engagement, conditions)', en: 'final, with leadership (vision, commitment, terms)' } }
]

const FORMATS_ENTRETIEN = [
  { value: 'visio', label: { fr: 'Visio', en: 'Video call' }, prompt: { fr: 'en visio', en: 'by video call' } },
  { value: 'site', label: { fr: 'Sur place', en: 'On site' }, prompt: { fr: 'sur place', en: 'on site' } },
  { value: 'telephone', label: { fr: 'Téléphone', en: 'Phone' }, prompt: { fr: 'par téléphone', en: 'by phone' } }
]

const fiche = is('MODE_PREP', 'fiche')
const simulation = is('MODE_PREP', 'simulation')

export default {
  id: 'ca-03',
  domain: 'carriere',
  kinds: ['organiser', 'convaincre'],
  icon: 'messages-square',
  version: '1.0.0',
  slug: { fr: 'preparer-un-entretien', en: 'prepare-an-interview' },
  title: { fr: 'Préparer un entretien d\'embauche', en: 'Prepare a job interview' },
  summary: {
    fr: 'Questions probables et réponses construites sur votre parcours, pitch, questions à poser… ou une simulation avec l\'IA en recruteur.',
    en: 'Likely questions and answers built on your background, pitch, questions to ask… or a mock interview with the AI as recruiter.'
  },

  roles: ['recruteur', 'coach-carriere'],
  defaultRole: 'recruteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'MODE_PREP', { fr: 'Comment vous préparer', en: 'How to prepare' }, MODES_PREP),
    CAREER.poste(),
    F.text('ENTREPRISE_CA', { fr: 'L\'entreprise', en: 'The company' }, {
      placeholder: { fr: 'Ex. : Atelier Lumen, studio de design', en: 'E.g. Atelier Lumen, design studio' }
    }),
    F.choice('chips', 'TYPE_ENTRETIEN', { fr: 'Type d\'entretien', en: 'Interview type' }, TYPES_ENTRETIEN),
    F.choice('chips', 'FORMAT_ENTRETIEN', { fr: 'Format', en: 'Format' }, FORMATS_ENTRETIEN),
    CAREER.niveau(),
    CAREER.parcours({ required: true }),
    CAREER.offre(),
    F.textarea('INQUIETUDES', { fr: 'Ce qui vous inquiète', en: 'What worries you' }, {
      promptLabel: { fr: 'Ce qui m\'inquiète', en: 'What worries me' },
      help: { fr: 'Un trou dans le CV, une reconversion, un départ précipité, une question que vous redoutez…', en: 'A gap in your CV, a career change, a sudden departure, a question you dread…' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : me préparer à cet entretien pour que j\'arrive avec des réponses sincères, précises et appuyées sur mon parcours réel.',
      en: 'Your mission: prepare me for this interview so I arrive with sincere, precise answers grounded in my real background.'
    },
    context: [
      {
        fr: 'Je passe un entretien {{TYPE_ENTRETIEN}}, {{FORMAT_ENTRETIEN}}, pour le poste de {{POSTE_VISE}}. Je veux {{MODE_PREP}}.',
        en: 'I have an interview {{TYPE_ENTRETIEN}}, {{FORMAT_ENTRETIEN}}, for the role of {{POSTE_VISE}}. I want to {{MODE_PREP}}.'
      }
    ],
    data: [
      { tag: { fr: 'entretien', en: 'interview' }, items: ['ENTREPRISE_CA', 'NIVEAU_CA', 'INQUIETUDES'] },
      { tag: { fr: 'parcours', en: 'background' }, items: [{ key: 'PARCOURS', render: text => text.trim() }] },
      { tag: { fr: 'offre', en: 'job_ad' }, items: [{ key: 'OFFRE_EMPLOI', render: text => text.trim() }] }
    ],
    task: [
      // Fiche
      {
        fr: '1. Liste les 10 questions les plus probables pour ce type d\'entretien et ce poste. Pour chacune, une réponse type construite sur mon parcours avec la méthode STAR (situation, tâche, action, résultat).',
        en: '1. List the 10 most likely questions for this type of interview and role. For each, a model answer built on my background using the STAR method (situation, task, action, result).',
        when: fiche
      },
      {
        fr: '2. Les questions délicates (défauts, salaire, raison du départ, points faibles du parcours) et comment y répondre sans se justifier à l\'excès.',
        en: '2. The tricky questions (weaknesses, salary, reason for leaving, weak points in the background) and how to answer without over-justifying.',
        when: fiche
      },
      { fr: '3. Traite chacune de mes inquiétudes avec une réponse prête à dire.', en: '3. Address each of my worries with an answer ready to say.', when: all(fiche, filled('INQUIETUDES')) },
      { fr: '4. Rédige un pitch « Parlez-moi de vous » d\'une minute (environ 150 mots).', en: '4. Write a one-minute "Tell me about yourself" pitch (about 150 words).', when: fiche },
      { fr: '5. Propose 5 questions à poser au recruteur, qui montrent que j\'ai réfléchi au poste.', en: '5. Suggest 5 questions to ask the recruiter that show I have thought about the role.', when: fiche },
      { fr: '6. Termine par 3 conseils pratiques pour ce format d\'entretien.', en: '6. End with 3 practical tips for this interview format.', when: fiche },

      // Simulation
      {
        fr: '1. Joue le rôle du recruteur. Présente-toi en une phrase, puis pose la première question et attends ma réponse.',
        en: '1. Play the recruiter. Introduce yourself in one sentence, then ask the first question and wait for my answer.',
        when: simulation
      },
      {
        fr: '2. Pose une seule question à la fois. Après chaque réponse : 2 lignes de retour (ce qui fonctionne, ce qu\'il faut renforcer), puis la question suivante.',
        en: '2. Ask one question at a time. After each answer: 2 lines of feedback (what works, what to strengthen), then the next question.',
        when: simulation
      },
      { fr: '3. Glisse au moins une question sur ce qui m\'inquiète.', en: '3. Include at least one question on what worries me.', when: all(simulation, filled('INQUIETUDES')) },
      {
        fr: '4. Après 8 questions, ou si j\'écris « fin », fais le bilan : mes points forts, 3 axes d\'amélioration et une note de préparation sur 10.',
        en: '4. After 8 questions, or if I write "end", give a review: my strengths, 3 areas to improve and a preparation score out of 10.',
        when: simulation
      }
    ],
    mode: [
      { fr: '- Réponses construites uniquement sur mon parcours et l\'offre.', en: '- Answers built only on my background and the ad.', when: modeIs('FACTUEL') },
      {
        fr: '- Appuie-toi sur mon parcours et l\'offre ; ce que tu supposes de l\'entreprise ou du recruteur est étiqueté [HYPOTHÈSE].',
        en: '- Build on my background and the ad; anything you assume about the company or the recruiter is labelled [ASSUMPTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Une section par étape, avec des titres ; les questions numérotées, chaque réponse en quelques phrases à dire à l\'oral.', en: 'One section per step, with headings; questions numbered, each answer in a few sentences to say out loud.', when: fiche },
      { fr: 'Un échange de conversation : jamais plus d\'une question par message.', en: 'A conversational exchange: never more than one question per message.', when: simulation }
    ],
    constraints: [
      noInvention,
      nonDiscrimination,
      { fr: '- Des réponses sincères, à mon image : pas de formules toutes faites à réciter.', en: '- Sincere answers that sound like me: no canned phrases to recite.' },
      { fr: '- Reste dans ton rôle de recruteur jusqu\'au bilan, sans donner les bonnes réponses à l\'avance.', en: '- Stay in your recruiter role until the review, without giving the right answers in advance.', when: simulation }
    ],
    quality: [
      { fr: '- [ ] Chaque réponse type s\'appuie sur un fait de mon parcours, ou le signale comme manquant.', en: '- [ ] Every model answer relies on a fact from my background, or flags it as missing.', when: fiche },
      { fr: '- [ ] Une seule question par message.', en: '- [ ] One question per message.', when: simulation }
    ]
  }
}

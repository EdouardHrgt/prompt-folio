/**
 * EV-05 — Mesurer la satisfaction et faire le bilan.
 * Deux moments : créer le questionnaire (avant) ou analyser les résultats (après).
 */
import { F } from '../fields.js'
import { eventFields } from './fields.js'
import { all, filled, formatIs, is } from '../helpers.js'

const MOMENTS = [
  { value: 'questionnaire', label: { fr: 'Créer le questionnaire', en: 'Create the survey' } },
  { value: 'analyse', label: { fr: 'Analyser les résultats', en: 'Analyse the results' } }
]

const ASPECTS = [
  ['contenu', 'Contenu', 'Content'],
  ['intervenants', 'Intervenants', 'Speakers'],
  ['organisation', 'Organisation', 'Organisation'],
  ['lieu', 'Lieu', 'Venue'],
  ['restauration', 'Restauration', 'Catering'],
  ['networking', 'Networking', 'Networking']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const NB_QUESTIONS = ['5', '10', '15'].map(n => ({ value: n, label: { fr: `${n} questions`, en: `${n} questions` }, prompt: { fr: n, en: n } }))

const questionnaire = is('BILAN_MODE', 'questionnaire')
const analyse = is('BILAN_MODE', 'analyse')
const KEYS = ['TYPE_EVENT', 'PARTICIPANTS_NB', 'OBJECTIF_EVENT']

const INDICATEURS_TYPES = [
  ['Inscrits', 'Registered'],
  ['Présents', 'Attended'],
  ['Budget (€)', 'Budget (€)'],
  ['Satisfaction moyenne (/5)', 'Average satisfaction (/5)'],
  ['Recommandation (NPS)', 'Recommendation (NPS)']
]

export default {
  id: 'ev-05',
  domain: 'evenementiel',
  kinds: ['analyser'],
  icon: 'star',
  version: '1.0.0',
  slug: { fr: 'satisfaction-et-bilan', en: 'feedback-and-review' },
  title: { fr: 'Mesurer la satisfaction et faire le bilan', en: 'Measure satisfaction and review the event' },
  summary: {
    fr: 'Avant : un questionnaire court et sans biais. Après : les écarts, les commentaires classés et les leçons pour la prochaine édition.',
    en: 'Before: a short, unbiased survey. After: gaps, sorted comments and lessons for the next edition.'
  },

  roles: ['charge-etudes', 'chef-projet-evenementiel'],
  defaultRole: 'charge-etudes',
  modes: ['FACTUEL'],
  formats: ['TEXTE', 'TABLEAU'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: true, longueur: false, tons: null },

  fields: [
    F.choice('segmented', 'BILAN_MODE', { fr: 'Vous voulez', en: 'You want to' }, MOMENTS),
    ...eventFields(KEYS, { required: ['OBJECTIF_EVENT'] }),
    F.multichoice('ASPECTS', { fr: 'Aspects à évaluer', en: 'Aspects to rate' }, ASPECTS, {
      required: true,
      default: ['contenu', 'intervenants', 'organisation', 'lieu'],
      showIf: questionnaire
    }),
    F.choice('chips', 'NB_QUESTIONS', { fr: 'Nombre de questions', en: 'Number of questions' }, NB_QUESTIONS, { default: '10', showIf: questionnaire }),
    F.table('INDICATEURS_EVENT', { fr: 'Indicateurs', en: 'Indicators' }, [
      F.text('indicateur', { fr: 'Indicateur', en: 'Indicator' }, { required: true }),
      F.text('prevu', { fr: 'Prévu', en: 'Planned' }),
      F.text('reel', { fr: 'Réel', en: 'Actual' })
    ], {
      required: true,
      showIf: analyse,
      max: 15,
      addLabel: { fr: 'Ajouter un indicateur', en: 'Add an indicator' },
      presetLabel: { fr: 'Partir des indicateurs courants', en: 'Start from common indicators' },
      preset: (v, locale) => INDICATEURS_TYPES.map(([fr, en]) => ({ indicateur: locale === 'en' ? en : fr, prevu: '', reel: '' }))
    }),
    F.textarea('VERBATIMS', { fr: 'Commentaires des participants', en: 'Attendee comments' }, {
      showIf: analyse,
      help: { fr: 'Collez les réponses aux questions ouvertes, telles quelles.', en: 'Paste the open-question answers as they are.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : mesurer ce que les participants ont vraiment pensé de l\'événement, et en tirer des décisions pour la prochaine fois.',
      en: 'Your mission: measure what attendees really thought of the event, and turn it into decisions for next time.'
    },
    context: [
      { fr: 'Je dois créer le questionnaire de satisfaction de l\'événement décrit dans <evenement>.', en: 'I need to create the satisfaction survey for the event described in <event>.', when: questionnaire },
      { fr: 'Je dois faire le bilan de l\'événement décrit dans <evenement>, à partir des résultats fournis.', en: 'I need to review the event described in <event>, from the results provided.', when: analyse }
    ],
    data: [
      { tag: { fr: 'evenement', en: 'event' }, items: [...KEYS, 'ASPECTS'] },
      {
        tag: { fr: 'resultats', en: 'results' },
        items: [
          {
            key: 'INDICATEURS_EVENT',
            render: (rows, v, locale) => rows.filter(r => r.indicateur?.trim()).map(r => {
              const fr = locale === 'fr'
              return `- ${r.indicateur.trim()}${fr ? ' : prévu ' : ': planned '}${r.prevu?.trim() || '?'}${fr ? ', réel ' : ', actual '}${r.reel?.trim() || '?'}`
            }).join('\n')
          },
          'VERBATIMS'
        ]
      }
    ],
    task: [
      // Questionnaire
      { fr: '1. Rédige une introduction de 2 phrases : à quoi sert le questionnaire et combien de temps il prend.', en: '1. Write a 2-sentence introduction: what the survey is for and how long it takes.', when: questionnaire },
      {
        fr: '2. Rédige {{NB_QUESTIONS}} questions sur ces aspects : {{ASPECTS}}. Pour chacune, indique son type : échelle de 1 à 5, recommandation de 0 à 10, choix multiple ou question ouverte.',
        en: '2. Write {{NB_QUESTIONS}} questions on these aspects: {{ASPECTS}}. For each, state its type: 1-to-5 scale, 0-to-10 recommendation, multiple choice or open question.',
        when: questionnaire
      },
      {
        fr: '3. Ordonne les questions du général au détail, avec une seule idée par question, la question de recommandation (0 à 10) en premier et 2 questions ouvertes au plus, à la fin.',
        en: '3. Order the questions from general to specific, one idea per question, the recommendation question (0 to 10) first and at most 2 open questions, at the end.',
        when: questionnaire
      },
      { fr: '4. Indique la durée estimée et comment analyser les réponses.', en: '4. State the estimated time and how to analyse the answers.', when: questionnaire },
      // Analyse
      {
        fr: '1. Pour chaque indicateur, calcule l\'écart entre le prévu et le réel, en valeur et en pourcentage, en montrant le calcul.',
        en: '1. For each indicator, calculate the gap between planned and actual, in value and percentage, showing the calculation.',
        when: analyse
      },
      {
        fr: '2. Classe les commentaires par thème, avec le nombre de mentions et une citation représentative par thème.',
        en: '2. Group the comments by theme, with the number of mentions and one representative quote per theme.',
        when: all(analyse, filled('VERBATIMS'))
      },
      { fr: '3. Dégage 3 réussites et 3 axes d\'amélioration, chacun appuyé sur un chiffre ou un commentaire.', en: '3. Identify 3 successes and 3 areas to improve, each backed by a figure or comment.', when: analyse },
      { fr: '4. Indique si l\'objectif est atteint, partiellement atteint ou non atteint, et pourquoi.', en: '4. State whether the goal was met, partly met or not met, and why.', when: analyse },
      { fr: '5. Propose 3 à 5 recommandations concrètes pour la prochaine édition.', en: '5. Suggest 3 to 5 concrete recommendations for the next edition.', when: analyse }
    ],
    mode: [
      {
        fr: '- Questions neutres, sans suggérer la réponse attendue.',
        en: '- Neutral questions, without suggesting the expected answer.',
        when: questionnaire
      },
      {
        fr: '- Appuie-toi uniquement sur les chiffres et les commentaires fournis : aucune donnée inventée, une valeur manquante est signalée [DONNÉE MANQUANTE].',
        en: '- Rely only on the figures and comments provided: no invented data, a missing value is flagged [MISSING DATA].',
        when: analyse
      }
    ],
    format: [
      { fr: 'Le questionnaire prêt à copier dans un outil de sondage : chaque question numérotée, avec son type et ses choix de réponse.', en: 'The survey ready to paste into a survey tool: each question numbered, with its type and answer options.', when: all(questionnaire, formatIs('TEXTE')) },
      { fr: '| N° | Question | Type | Choix de réponse |', en: '| No. | Question | Type | Answer options |', when: all(questionnaire, formatIs('TABLEAU')) },
      { fr: 'Un bilan rédigé avec intertitres ; les indicateurs en tableau | Indicateur | Prévu | Réel | Écart | Écart % |.', en: 'A written review with headings; indicators as a table | Indicator | Planned | Actual | Gap | Gap % |.', when: all(analyse, formatIs('TEXTE')) },
      { fr: 'Les indicateurs en tableau | Indicateur | Prévu | Réel | Écart | Écart % |, les thèmes en tableau | Thème | Mentions | Citation |, le reste en listes courtes.', en: 'Indicators as a table | Indicator | Planned | Actual | Gap | Gap % |, themes as a table | Theme | Mentions | Quote |, the rest as short lists.', when: all(analyse, formatIs('TABLEAU')) }
    ],
    constraints: [
      { fr: '- Questionnaire de 3 minutes au maximum : chaque question doit servir une décision.', en: '- Survey of 3 minutes at most: every question must inform a decision.', when: questionnaire },
      { fr: '- Les citations sont reprises mot pour mot, sans nom.', en: '- Quotes are reproduced word for word, without names.', when: analyse }
    ],
    quality: [
      { fr: '- [ ] Le nombre de questions demandé est respecté.', en: '- [ ] The requested number of questions is met.', when: questionnaire },
      { fr: '- [ ] Chaque écart se recalcule à partir des valeurs affichées.', en: '- [ ] Every gap can be recalculated from the values shown.', when: analyse }
    ]
  }
}

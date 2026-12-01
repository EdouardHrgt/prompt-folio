/**
 * AP-05 — Concevoir une formation ou un atelier (pour formateurs, managers, enseignants).
 */
import { F } from '../fields.js'
import { accuracyRule } from './fields.js'
import { filled, modeIs } from '../helpers.js'

const FORMATS_FORMATION = [
  { value: 'presentiel', label: { fr: 'Présentiel', en: 'In person' }, prompt: { fr: 'en présentiel', en: 'in person' } },
  { value: 'distanciel', label: { fr: 'Distanciel', en: 'Remote' }, prompt: { fr: 'à distance (visio)', en: 'remote (video call)' } },
  { value: 'hybride', label: { fr: 'Hybride', en: 'Hybrid' }, prompt: { fr: 'en hybride', en: 'hybrid' } },
  { value: 'elearning', label: { fr: 'E-learning', en: 'E-learning' }, prompt: { fr: 'en e-learning (autonomie)', en: 'as self-paced e-learning' } }
]

export default {
  id: 'ap-05',
  domain: 'apprendre',
  kinds: ['organiser'],
  icon: 'school',
  version: '1.0.0',
  slug: { fr: 'concevoir-une-formation', en: 'design-a-training-course' },
  title: { fr: 'Concevoir une formation ou un atelier', en: 'Design a training course or workshop' },
  summary: {
    fr: 'Objectifs mesurables, déroulé minuté avec des activités participatives, évaluation et matériel : une formation prête à animer.',
    en: 'Measurable objectives, a timed outline with interactive activities, assessment and materials: a course ready to run.'
  },

  roles: ['ingenieur-pedagogique', 'professeur'],
  defaultRole: 'ingenieur-pedagogique',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: true, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.text('SUJET_FORMATION', { fr: 'Sujet de la formation', en: 'Training topic' }, {
      required: true,
      placeholder: { fr: 'Ex. : mener un entretien de découverte client', en: 'E.g. running a customer discovery call' }
    }),
    F.text('PUBLIC_FORMATION', { fr: 'Public', en: 'Audience' }, {
      required: true,
      placeholder: { fr: 'Ex. : 12 commerciaux débutants', en: 'E.g. 12 junior sales reps' }
    }),
    F.text('DUREE_FORMATION', { fr: 'Durée', en: 'Duration' }, {
      required: true,
      placeholder: { fr: 'Ex. : 1 journée, ou 3 × 2 h', en: 'E.g. 1 day, or 3 × 2 hours' }
    }),
    F.choice('chips', 'FORMAT_FORMATION', { fr: 'Format', en: 'Format' }, FORMATS_FORMATION),
    F.repeater('OBJECTIFS_PEDA', { fr: 'Objectifs pédagogiques', en: 'Learning objectives' }, [
      F.text('texte', { fr: 'À la fin, les participants sauront…', en: 'By the end, participants will be able to…' }, { required: true })
    ], {
      max: 6,
      itemLabel: { fr: 'Objectif', en: 'Objective' },
      addLabel: { fr: 'Ajouter un objectif', en: 'Add an objective' }
    }),
    F.textarea('CONTRAINTES_FORMATION', { fr: 'Contraintes', en: 'Constraints' }, {
      help: { fr: 'Matériel, salles, budget, outils imposés…', en: 'Equipment, rooms, budget, required tools…' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : concevoir une formation active, où les participants pratiquent plus qu\'ils n\'écoutent, et dont on peut mesurer les acquis.',
      en: 'Your mission: design an active course where participants practise more than they listen, and whose outcomes can be measured.'
    },
    context: [
      { fr: 'Je dois concevoir une formation {{FORMAT_FORMATION}} sur : {{SUJET_FORMATION}}.', en: 'I need to design a course {{FORMAT_FORMATION}} on: {{SUJET_FORMATION}}.' }
    ],
    data: [
      { tag: { fr: 'cadre', en: 'frame' }, items: ['PUBLIC_FORMATION', 'DUREE_FORMATION', 'CONTRAINTES_FORMATION'] },
      {
        tag: { fr: 'objectifs', en: 'objectives' },
        items: [{ key: 'OBJECTIFS_PEDA', render: items => items.map(i => i.texte?.trim()).filter(Boolean).map(t => `- ${t}`).join('\n') }]
      }
    ],
    task: [
      { fr: '1. Reformule les objectifs avec des verbes observables (identifier, appliquer, construire…).', en: '1. Rephrase the objectives with observable verbs (identify, apply, build…).', when: filled('OBJECTIFS_PEDA') },
      { fr: '1. Propose 3 à 5 objectifs pédagogiques avec des verbes observables (identifier, appliquer, construire…).', en: '1. Suggest 3 to 5 learning objectives with observable verbs (identify, apply, build…).', when: v => !filled('OBJECTIFS_PEDA')(v) },
      { fr: '2. Construis le déroulé minuté, séquence par séquence : objectif visé, méthode, activité, durée, matériel.', en: '2. Build the timed outline, sequence by sequence: target objective, method, activity, duration, materials.' },
      { fr: '3. Prévois l\'évaluation : un test de positionnement au début, des vérifications pendant, une évaluation des acquis à la fin.', en: '3. Plan assessment: a placement check at the start, checks during, an assessment of outcomes at the end.' },
      { fr: '4. Liste le matériel et les supports à préparer.', en: '4. List the equipment and materials to prepare.' },
      { fr: '5. Propose un questionnaire de satisfaction de 5 questions.', en: '5. Suggest a 5-question satisfaction survey.' }
    ],
    mode: [
      { fr: '- Uniquement le cadre et les objectifs indiqués.', en: '- Only the frame and objectives given.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux proposer une activité plus originale par séquence, étiquetée [SUGGESTION].', en: '- You may suggest one more original activity per sequence, labelled [SUGGESTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Le déroulé en tableau | Horaire | Séquence | Objectif | Méthode et activité | Matériel | ; le reste en listes courtes.', en: 'The outline as a table | Time | Sequence | Objective | Method and activity | Materials |; the rest as short lists.', when: v => v.FORMAT === 'TABLEAU' },
      { fr: 'Un document rédigé, une section par séquence.', en: 'A written document, one section per sequence.', when: v => v.FORMAT === 'TEXTE' }
    ],
    constraints: [
      { fr: '- Pas plus de 20 minutes d\'exposé à la suite ; chaque séquence contient au moins une activité où les participants pratiquent.', en: '- No more than 20 minutes of lecture in a row; every sequence includes at least one activity where participants practise.' },
      { fr: '- La somme des durées correspond exactement à la durée indiquée, pauses comprises.', en: '- The durations add up exactly to the stated duration, breaks included.' },
      { fr: '- Chaque objectif est relié à au moins une activité et à une évaluation.', en: '- Every objective is linked to at least one activity and one assessment.' },
      accuracyRule
    ],
    quality: [
      { fr: '- [ ] Le total des durées est exact.', en: '- [ ] The total duration is exact.' },
      { fr: '- [ ] Aucun objectif sans activité ni évaluation.', en: '- [ ] No objective without an activity and an assessment.' }
    ]
  }
}

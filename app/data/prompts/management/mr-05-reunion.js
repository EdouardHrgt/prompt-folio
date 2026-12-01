/**
 * MR-05 — Préparer et animer une réunion : ordre du jour minuté, invitation, animation, relevé de décisions.
 */
import { F } from '../fields.js'
import { is, modeIs } from '../helpers.js'

const OBJECTIFS = [
  ['decider', 'Décider', 'Decide', 'prendre une décision'],
  ['informer', 'Informer', 'Inform', 'informer les participants'],
  ['resoudre', 'Résoudre un problème', 'Solve a problem', 'résoudre un problème'],
  ['idees', 'Trouver des idées', 'Generate ideas', 'trouver des idées'],
  ['point', 'Faire le point', 'Check in', 'faire le point sur l\'avancement']
].map(([value, fr, en, pfr]) => ({ value, label: { fr, en }, prompt: { fr: pfr, en: en.toLowerCase() } }))

const FORMATS_REUNION = [
  { value: 'site', label: { fr: 'Sur place', en: 'In person' }, prompt: { fr: 'sur place', en: 'in person' } },
  { value: 'visio', label: { fr: 'Visio', en: 'Video call' }, prompt: { fr: 'en visio', en: 'by video call' } },
  { value: 'hybride', label: { fr: 'Hybride', en: 'Hybrid' }, prompt: { fr: 'en hybride', en: 'hybrid' } }
]

export default {
  id: 'mr-05',
  domain: 'management',
  kinds: ['organiser'],
  icon: 'users-round',
  version: '1.0.0',
  slug: { fr: 'preparer-une-reunion', en: 'prepare-a-meeting' },
  title: { fr: 'Préparer et animer une réunion', en: 'Prepare and run a meeting' },
  summary: {
    fr: 'Ordre du jour minuté, invitation, technique d\'animation adaptée à l\'objectif et modèle de relevé de décisions.',
    en: 'Timed agenda, invitation, a facilitation technique suited to the goal and a decision log template.'
  },

  roles: ['manager', 'coach-management'],
  defaultRole: 'manager',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('chips', 'OBJECTIF_REUNION', { fr: 'Objectif de la réunion', en: 'Meeting goal' }, OBJECTIFS),
    F.text('SUJET_REUNION', { fr: 'Sujet', en: 'Topic' }, {
      required: true,
      placeholder: { fr: 'Ex. : choisir le prestataire du nouveau site', en: 'E.g. choosing the vendor for the new website' }
    }),
    F.text('PARTICIPANTS_REUNION', { fr: 'Participants', en: 'Attendees' }, {
      placeholder: { fr: 'Ex. : 6 personnes, marketing, technique, direction', en: 'E.g. 6 people, marketing, tech, management' }
    }),
    F.text('DUREE_REUNION', { fr: 'Durée', en: 'Length' }, { placeholder: { fr: 'Ex. : 45 min', en: 'E.g. 45 min' } }),
    F.choice('segmented', 'FORMAT_REUNION', { fr: 'Format', en: 'Format' }, FORMATS_REUNION),
    F.textarea('POINTS_REUNION', { fr: 'Points à aborder', en: 'Points to cover' })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : faire de cette réunion un moment court et utile, qui se termine par des décisions et des actions claires.',
      en: 'Your mission: make this meeting short and useful, ending with clear decisions and actions.'
    },
    context: [{ fr: 'Je prépare une réunion {{FORMAT_REUNION}} pour {{OBJECTIF_REUNION}} : {{SUJET_REUNION}}.', en: 'I am preparing a meeting {{FORMAT_REUNION}} to {{OBJECTIF_REUNION}}: {{SUJET_REUNION}}.' }],
    data: [{ tag: { fr: 'reunion', en: 'meeting' }, items: ['PARTICIPANTS_REUNION', 'DUREE_REUNION', 'POINTS_REUNION'] }],
    task: [
      { fr: '1. Dis d\'abord si un mail suffirait à la place de la réunion, et propose-le si c\'est le cas.', en: '1. First say whether an email would do instead of the meeting, and propose it if so.', when: is('OBJECTIF_REUNION', 'informer') },
      { fr: '2. Construis l\'ordre du jour minuté : pour chaque point, un responsable et le résultat attendu (décision, liste d\'idées, information).', en: '2. Build the timed agenda: for each point, an owner and the expected result (decision, list of ideas, information).' },
      { fr: '3. Rédige le mail d\'invitation : objectif, ordre du jour, ce qu\'il faut préparer.', en: '3. Write the invitation email: goal, agenda, what to prepare.' },
      { fr: '4. Propose la technique d\'animation adaptée à l\'objectif (tour de table, vote pondéré, 1-2-4-All, matrice de décision…) et explique-la en 3 lignes.', en: '4. Suggest the facilitation technique suited to the goal (round table, weighted vote, 1-2-4-All, decision matrix…) and explain it in 3 lines.' },
      { fr: '5. Donne 3 phrases pour recadrer un débat qui dérive ou une personne qui monopolise la parole.', en: '5. Give 3 lines to rein in a drifting debate or someone dominating the conversation.' },
      { fr: '6. Termine par un modèle de relevé de décisions : décision, responsable, échéance.', en: '6. End with a decision log template: decision, owner, deadline.' }
    ],
    mode: [
      { fr: '- Uniquement les points fournis.', en: '- Only the points provided.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux ajouter un point manquant évident, étiqueté [SUGGESTION].', en: '- You may add an obviously missing point, labelled [SUGGESTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'L\'ordre du jour en tableau | Horaire | Point | Responsable | Résultat attendu | ; le reste en sections courtes.', en: 'The agenda as a table | Time | Item | Owner | Expected result |; the rest in short sections.', when: v => v.FORMAT === 'TABLEAU' },
      { fr: 'Un document rédigé, une section par étape.', en: 'A written document, one section per step.', when: v => v.FORMAT === 'TEXTE' }
    ],
    constraints: [
      { fr: '- L\'ordre du jour tient dans la durée prévue, avec 5 minutes de marge.', en: '- The agenda fits the planned length, with 5 minutes to spare.' },
      { fr: '- Visio ou hybride : règles de prise de parole, caméra, et une personne qui veille aux participants à distance.', en: '- Video or hybrid: speaking rules, cameras, and someone looking after remote attendees.', when: is('FORMAT_REUNION', 'visio', 'hybride') },
      { fr: '- Pour une décision : précise qui décide et comment (consensus, vote, arbitrage).', en: '- For a decision: state who decides and how (consensus, vote, arbitration).', when: is('OBJECTIF_REUNION', 'decider') }
    ],
    quality: [
      { fr: '- [ ] Chaque point a un responsable et un résultat attendu.', en: '- [ ] Every item has an owner and an expected result.' },
      { fr: '- [ ] La somme des durées tient dans le temps prévu.', en: '- [ ] The durations fit the planned time.' }
    ]
  }
}

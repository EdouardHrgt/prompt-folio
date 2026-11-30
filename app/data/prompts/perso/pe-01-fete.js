/**
 * PE-01 — Organiser une fête (anniversaire, crémaillère, baby shower…).
 */
import { F } from '../fields.js'
import { PERSO, PEOPLE_KEYS, allergyRule, hasChildren, homeTone, peopleFields } from './fields.js'
import { filled, formatIs, is, modeIs } from '../helpers.js'

const OCCASIONS = [
  ['anniversaire-enfant', 'Anniversaire d\'enfant', 'Child\'s birthday', 'un anniversaire d\'enfant', 'a child\'s birthday'],
  ['anniversaire-adulte', 'Anniversaire d\'adulte', 'Adult\'s birthday', 'un anniversaire d\'adulte', 'an adult\'s birthday'],
  ['cremaillere', 'Crémaillère', 'Housewarming', 'une pendaison de crémaillère', 'a housewarming'],
  ['baby-shower', 'Baby shower', 'Baby shower', 'une baby shower', 'a baby shower'],
  ['famille', 'Fête de famille', 'Family party', 'une fête de famille', 'a family party'],
  ['retrouvailles', 'Départ / retrouvailles', 'Farewell / reunion', 'une fête de départ ou de retrouvailles', 'a farewell or reunion party']
].map(([value, fr, en, pfr, pen]) => ({ value, label: { fr, en }, prompt: { fr: pfr, en: pen } }))

const LIEUX = [
  { value: 'maison', label: { fr: 'À la maison', en: 'At home' }, prompt: { fr: 'à la maison', en: 'at home' } },
  { value: 'salle', label: { fr: 'Salle louée', en: 'Rented room' }, prompt: { fr: 'dans une salle louée', en: 'in a rented room' } },
  { value: 'exterieur', label: { fr: 'En extérieur', en: 'Outdoors' }, prompt: { fr: 'en extérieur', en: 'outdoors' } }
]

const DUREES = [
  { value: '2h', label: { fr: '2 heures', en: '2 hours' }, prompt: { fr: '2 heures', en: '2 hours' } },
  { value: 'apres-midi', label: { fr: 'Un après-midi', en: 'An afternoon' }, prompt: { fr: 'un après-midi', en: 'an afternoon' } },
  { value: 'soiree', label: { fr: 'Une soirée', en: 'An evening' }, prompt: { fr: 'une soirée', en: 'an evening' } },
  { value: 'journee', label: { fr: 'Une journée', en: 'A whole day' }, prompt: { fr: 'une journée', en: 'a whole day' } }
]

const enfant = v => is('OCCASION', 'anniversaire-enfant')(v) || hasChildren(v)

export default {
  id: 'pe-01',
  domain: 'perso',
  kinds: ['organiser', 'imaginer'],
  icon: 'party-popper',
  version: '1.0.0',
  slug: { fr: 'organiser-une-fete', en: 'plan-a-party' },
  title: { fr: 'Organiser une fête', en: 'Plan a party' },
  summary: {
    fr: 'Anniversaire, crémaillère, baby shower… : thème, activités adaptées à l\'âge, planning, courses et invitation.',
    en: 'Birthday, housewarming, baby shower…: theme, age-appropriate activities, schedule, shopping and invitation.'
  },

  roles: ['organisateur', 'cuisinier'],
  defaultRole: 'organisateur',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: ['chaleureux', 'enthousiaste', 'neutre'] },

  fields: [
    F.choice('chips', 'OCCASION', { fr: 'Occasion', en: 'Occasion' }, OCCASIONS),
    F.text('POUR_QUI', { fr: 'Pour qui', en: 'Who it is for' }, {
      required: true,
      placeholder: { fr: 'Ex. : Léa, 7 ans', en: 'E.g. Lea, 7' }
    }),
    F.date('DATE_FETE', { fr: 'Date', en: 'Date' }),
    F.choice('segmented', 'LIEU_FETE', { fr: 'Où', en: 'Where' }, LIEUX),
    F.choice('chips', 'DUREE_FETE', { fr: 'Durée', en: 'Duration' }, DUREES, { default: 'apres-midi' }),
    ...peopleFields(),
    F.tags('GOUTS', { fr: 'Ce que la personne aime', en: 'What they love' }, {
      placeholder: { fr: 'Ex. : les dinosaures', en: 'E.g. dinosaurs' }
    }),
    F.text('THEME', { fr: 'Thème souhaité', en: 'Preferred theme' }, {
      help: { fr: 'Laissez vide pour que l\'IA en propose.', en: 'Leave empty for the AI to suggest some.' }
    }),
    PERSO.allergies(),
    PERSO.budget()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : préparer une fête dont tout le monde se souviendra, simple à organiser pour l\'hôte.',
      en: 'Your mission: plan a party everyone will remember, simple for the host to organise.'
    },
    context: [
      { fr: 'J\'organise {{OCCASION}}, {{LIEU_FETE}}, pendant {{DUREE_FETE}}. Les détails sont dans <fete>.', en: 'I am organising {{OCCASION}}, {{LIEU_FETE}}, for {{DUREE_FETE}}. Details are in <party>.' }
    ],
    data: [
      { tag: { fr: 'fete', en: 'party' }, items: ['POUR_QUI', 'DATE_FETE', ...PEOPLE_KEYS, 'GOUTS', 'THEME', 'BUDGET_PERSO'] }
    ],
    task: [
      { fr: '1. Propose 3 thèmes adaptés à la personne et à l\'âge des invités, puis recommande-en un.', en: '1. Suggest 3 themes suited to the person and the guests\' ages, then recommend one.', when: v => !filled('THEME')(v) },
      { fr: '1. Développe le thème demandé : décoration, ambiance, tenue éventuelle.', en: '1. Develop the requested theme: decor, atmosphere, any dress code.', when: filled('THEME') },
      { fr: '2. Propose les activités ou jeux, avec leur durée, adaptés à l\'âge des participants.', en: '2. Suggest activities or games, with timings, suited to the participants\' ages.' },
      { fr: '3. Établis le planning de préparation, de J-15 au jour J.', en: '3. Draw up the preparation schedule, from D-15 to the day.' },
      { fr: '4. Écris le déroulé de la fête, heure par heure.', en: '4. Write the party running order, hour by hour.' },
      { fr: '5. Dresse la liste de courses et de matériel, avec un budget estimé par poste.', en: '5. List the shopping and supplies, with an estimated budget per item.' },
      { fr: '6. Rédige un texte d\'invitation court.', en: '6. Write a short invitation.' }
    ],
    mode: [
      { fr: '- Idées simples et faciles à réaliser à la maison (audace {{AUDACE}}/5).', en: '- Simple ideas, easy to do at home (boldness {{AUDACE}}/5).', when: modeIs('MIXTE') },
      { fr: '- Idées originales qui surprennent (audace {{AUDACE}}/5 : 1 = classique, 5 = très original), toujours réalisables avec le budget.', en: '- Original, surprising ideas (boldness {{AUDACE}}/5: 1 = classic, 5 = very original), always achievable on budget.', when: modeIs('CREATIF') }
    ],
    format: [
      { fr: 'Une section par étape, en listes courtes et cochables.', en: 'One section per step, as short tick-box lists.', when: formatIs('LISTE') },
      { fr: 'Une section par étape, rédigée simplement.', en: 'One section per step, written simply.', when: formatIs('TEXTE') }
    ],
    constraints: [
      homeTone,
      allergyRule,
      { fr: '- Les prix sont des estimations : marque-les [ESTIMATION].', en: '- Prices are estimates: mark them [ESTIMATE].' },
      { fr: '- Le budget total ne dépasse pas le budget indiqué.', en: '- The total does not exceed the stated budget.', when: filled('BUDGET_PERSO') },
      {
        fr: '- Fête avec des enfants : pas d\'alcool dans les activités, pas de petits objets avalables pour les moins de 3 ans, des activités encadrées et une solution de repli en cas de pluie.',
        en: '- Party with children: no alcohol in activities, no small swallowable items for under-3s, supervised activities and a rainy-day fallback.',
        when: enfant
      }
    ],
    quality: [
      { fr: '- [ ] Chaque activité convient à l\'âge des participants.', en: '- [ ] Every activity suits the participants\' ages.' },
      { fr: '- [ ] La liste de courses couvre tout le déroulé.', en: '- [ ] The shopping list covers the whole running order.' }
    ]
  }
}

/**
 * PE-04 — Préparer des vacances ou un week-end.
 * Recherche web autorisée par défaut : prix, horaires et conditions changent souvent.
 */
import { F } from '../fields.js'
import { PERSO, PEOPLE_KEYS, hasChildren, homeTone, peopleFields } from './fields.js'
import { filled, formatIs, missing, modeIs } from '../helpers.js'

const TRANSPORTS = [
  ['voiture', 'Voiture', 'Car'],
  ['train', 'Train', 'Train'],
  ['avion', 'Avion', 'Plane'],
  ['sur-place', 'À voir sur place', 'To be decided']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const RYTHMES = [
  { value: 'tranquille', label: { fr: 'Tranquille', en: 'Relaxed' }, prompt: { fr: 'tranquille (une activité principale par jour)', en: 'relaxed (one main activity a day)' } },
  { value: 'equilibre', label: { fr: 'Équilibré', en: 'Balanced' }, prompt: { fr: 'équilibré', en: 'balanced' } },
  { value: 'intense', label: { fr: 'Intense', en: 'Packed' }, prompt: { fr: 'intense (voir un maximum de choses)', en: 'packed (see as much as possible)' } }
]

const INTERETS = [
  ['nature', 'Nature', 'Nature'],
  ['culture', 'Culture', 'Culture'],
  ['plage', 'Plage', 'Beach'],
  ['gastronomie', 'Gastronomie', 'Food'],
  ['sport', 'Sport', 'Sport'],
  ['enfants', 'Activités pour enfants', 'Kids\' activities']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const HEBERGEMENTS = [
  ['', 'Au choix', 'Any'],
  ['hotel', 'Hôtel', 'Hotel'],
  ['location', 'Location', 'Rental'],
  ['camping', 'Camping', 'Campsite'],
  ['famille', 'Chez de la famille ou des amis', 'With family or friends']
].map(([value, fr, en]) => ({ value, label: { fr, en }, ...(value && { prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }) }))

export default {
  id: 'pe-04',
  domain: 'perso',
  kinds: ['organiser'],
  icon: 'luggage',
  version: '1.0.0',
  slug: { fr: 'preparer-des-vacances', en: 'plan-a-holiday' },
  title: { fr: 'Préparer des vacances ou un week-end', en: 'Plan a holiday or a weekend away' },
  summary: {
    fr: 'Itinéraire jour par jour au bon rythme, budget, liste de valise, documents et réservations à anticiper.',
    en: 'Day-by-day itinerary at the right pace, budget, packing list, documents and bookings to make early.'
  },

  roles: ['conseiller-voyage'],
  defaultRole: 'conseiller-voyage',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE', 'TABLEAU'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'web', PREVIEW: false, CITATIONS: false, AUDACE: 2 },
  response: { audace: true, public: false, longueur: false, tons: ['chaleureux', 'enthousiaste', 'neutre'] },

  fields: [
    F.text('DESTINATION', { fr: 'Destination', en: 'Destination' }, {
      help: { fr: 'Laissez vide pour que l\'IA en propose.', en: 'Leave empty for the AI to suggest some.' },
      placeholder: { fr: 'Ex. : Bretagne sud', en: 'E.g. South Brittany' }
    }),
    F.text('DATES', { fr: 'Dates ou période', en: 'Dates or period' }, {
      required: true,
      placeholder: { fr: 'Ex. : du 12 au 19 juillet, ou « un week-end en mai »', en: 'E.g. 12 to 19 July, or "a weekend in May"' }
    }),
    PERSO.city({ label: { fr: 'Ville de départ', en: 'Departure town' } }),
    ...peopleFields(),
    F.choice('chips', 'TRANSPORT', { fr: 'Transport', en: 'Transport' }, TRANSPORTS),
    F.choice('segmented', 'RYTHME', { fr: 'Rythme', en: 'Pace' }, RYTHMES, { default: 'equilibre' }),
    F.multichoice('INTERETS', { fr: 'Centres d\'intérêt', en: 'Interests' }, INTERETS),
    F.choice('chips', 'HEBERGEMENT', { fr: 'Hébergement', en: 'Accommodation' }, HEBERGEMENTS, { required: false }),
    PERSO.budget({ placeholder: { fr: 'Ex. : 1 500 € tout compris', en: 'E.g. €1,500 all in' } })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : préparer un séjour au bon rythme pour ces voyageurs, sans mauvaise surprise sur place.',
      en: 'Your mission: plan a trip at the right pace for these travellers, with no bad surprises on site.'
    },
    context: [
      { fr: 'Je prépare un séjour {{DATES}}. Les détails sont dans <voyage>.', en: 'I am planning a trip {{DATES}}. Details are in <trip>.' }
    ],
    data: [
      { tag: { fr: 'voyage', en: 'trip' }, items: ['DESTINATION', 'VILLE', ...PEOPLE_KEYS, 'TRANSPORT', 'RYTHME', 'INTERETS', 'HEBERGEMENT', 'BUDGET_PERSO'] }
    ],
    task: [
      {
        fr: '1. Propose 3 destinations adaptées aux voyageurs, à la saison, au transport et au budget, puis recommande-en une.',
        en: '1. Suggest 3 destinations suited to the travellers, season, transport and budget, then recommend one.',
        when: missing('DESTINATION')
      },
      {
        fr: '2. Construis l\'itinéraire jour par jour : activités, temps de trajet, une idée de repas, et une alternative en cas de pluie.',
        en: '2. Build the day-by-day itinerary: activities, travel time, a meal idea, and a rainy-day alternative.'
      },
      { fr: '3. Adapte chaque journée à l\'âge des enfants (siestes, distances, activités).', en: '3. Adapt each day to the children\'s ages (naps, distances, activities).', when: hasChildren },
      { fr: '4. Estime le budget par poste : transport, hébergement, repas, activités, imprévus.', en: '4. Estimate the budget by item: transport, accommodation, meals, activities, contingency.' },
      { fr: '5. Dresse la liste de valise adaptée à la destination, à la saison et aux voyageurs.', en: '5. Make a packing list suited to the destination, season and travellers.' },
      {
        fr: '6. Liste les documents à prévoir (pièce d\'identité, assurance, carte européenne d\'assurance maladie si besoin…) et les réservations à faire en avance.',
        en: '6. List the documents needed (ID, insurance, health cover card if relevant…) and the bookings to make in advance.'
      }
    ],
    mode: [
      { fr: '- Lieux et activités connus et fiables (audace {{AUDACE}}/5).', en: '- Well-known, reliable places and activities (boldness {{AUDACE}}/5).', when: modeIs('MIXTE') },
      { fr: '- Ose les lieux moins connus et les expériences originales (audace {{AUDACE}}/5), toujours accessibles avec les voyageurs indiqués.', en: '- Try lesser-known places and original experiences (boldness {{AUDACE}}/5), always suitable for these travellers.', when: modeIs('CREATIF') }
    ],
    format: [
      { fr: 'Une section par jour, puis budget, valise et documents.', en: 'One section per day, then budget, packing and documents.', when: formatIs('TEXTE') },
      { fr: 'Itinéraire en listes par jour ; valise et documents en listes cochables.', en: 'Itinerary as lists per day; packing and documents as tick-box lists.', when: formatIs('LISTE') },
      { fr: 'Itinéraire en tableau | Jour | Matin | Après-midi | Soir | Trajet |, puis budget en tableau, valise et documents en listes.', en: 'Itinerary as a table | Day | Morning | Afternoon | Evening | Travel |, then budget as a table, packing and documents as lists.', when: formatIs('TABLEAU') }
    ],
    constraints: [
      homeTone,
      { fr: '- Prix, horaires, jours de fermeture et conditions d\'entrée changent souvent : marque-les [À VÉRIFIER].', en: '- Prices, opening times, closing days and entry requirements change often: mark them [TO CHECK].' },
      { fr: '- Le budget total ne dépasse pas le budget indiqué.', en: '- The total does not exceed the stated budget.', when: filled('BUDGET_PERSO') }
    ],
    quality: [
      { fr: '- [ ] Les trajets de chaque journée sont réalistes.', en: '- [ ] Each day\'s travel is realistic.' },
      { fr: '- [ ] Le rythme correspond à celui demandé.', en: '- [ ] The pace matches the one requested.' }
    ]
  }
}

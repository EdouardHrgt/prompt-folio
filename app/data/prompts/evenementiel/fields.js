/**
 * Champs partagés du domaine Événementiel (niveau 2 de la bibliothèque de champs).
 * Chaque template choisit les champs de l'événement dont il a besoin :
 *   ...eventFields(['TYPE_EVENT', 'DATE_EVENT'], { required: ['OBJECTIF_EVENT'] })
 */
import { F } from '../fields.js'

const TYPES = [
  ['seminaire', 'Séminaire', 'Seminar', 'un séminaire', 'a seminar'],
  ['conference', 'Conférence', 'Conference', 'une conférence', 'a conference'],
  ['salon', 'Salon', 'Trade show', 'un salon', 'a trade show'],
  ['soiree', 'Soirée d\'entreprise', 'Company party', 'une soirée d\'entreprise', 'a company party'],
  ['team-building', 'Team building', 'Team building', 'un team building', 'a team-building event'],
  ['lancement', 'Lancement de produit', 'Product launch', 'un lancement de produit', 'a product launch'],
  ['formation', 'Formation', 'Training day', 'une journée de formation', 'a training day'],
  ['ag', 'Assemblée générale', 'General meeting', 'une assemblée générale', 'a general meeting']
].map(([value, fr, en, pfr, pen]) => ({ value, label: { fr, en }, prompt: { fr: pfr.replace(/^une? /, ''), en: pen.replace(/^an? /, '') } }))

const FORMATS = [
  { value: 'presentiel', label: { fr: 'Présentiel', en: 'In person' }, prompt: { fr: 'présentiel', en: 'in person' } },
  { value: 'hybride', label: { fr: 'Hybride', en: 'Hybrid' }, prompt: { fr: 'hybride (sur place et en ligne)', en: 'hybrid (on site and online)' } },
  { value: 'distanciel', label: { fr: 'En ligne', en: 'Online' }, prompt: { fr: 'en ligne', en: 'online' } }
]

const DUREES = [
  { value: 'soiree', label: { fr: 'Soirée', en: 'Evening' }, prompt: { fr: 'soirée', en: 'evening' } },
  { value: 'demi-journee', label: { fr: 'Demi-journée', en: 'Half day' }, prompt: { fr: 'demi-journée', en: 'half day' } },
  { value: 'journee', label: { fr: 'Journée', en: 'Full day' }, prompt: { fr: 'journée', en: 'full day' } },
  { value: 'plusieurs-jours', label: { fr: 'Plusieurs jours', en: 'Several days' }, prompt: { fr: 'plusieurs jours', en: 'several days' } }
]

const PUBLICS = [
  { value: 'collaborateurs', label: { fr: 'Collaborateurs', en: 'Employees' }, prompt: { fr: 'collaborateurs', en: 'employees' } },
  { value: 'clients', label: { fr: 'Clients', en: 'Clients' }, prompt: { fr: 'clients', en: 'clients' } },
  { value: 'partenaires', label: { fr: 'Partenaires', en: 'Partners' }, prompt: { fr: 'partenaires', en: 'partners' } },
  { value: 'grand-public', label: { fr: 'Grand public', en: 'General public' }, prompt: { fr: 'grand public', en: 'general public' } }
]

const g = { group: 'evenement' }

/** Définition de chaque champ partagé (clé → fabrique). */
const EVENT = {
  TYPE_EVENT: o => F.choice('chips', 'TYPE_EVENT', { fr: 'Type d\'événement', en: 'Type of event' }, TYPES, { ...g, ...o }),
  FORMAT_EVENT: o => F.choice('segmented', 'FORMAT_EVENT', { fr: 'Format', en: 'Format' }, FORMATS, { ...g, ...o }),
  DATE_EVENT: o => F.date('DATE_EVENT', { fr: 'Date', en: 'Date' }, { ...g, ...o }),
  DUREE_EVENT: o => F.choice('chips', 'DUREE_EVENT', { fr: 'Durée', en: 'Duration' }, DUREES, { default: 'journee', ...g, ...o }),
  PARTICIPANTS_NB: o => F.number('PARTICIPANTS_NB', { fr: 'Nombre de participants', en: 'Number of attendees' }, { min: 1, ...g, ...o }),
  LIEU: o => F.text('LIEU', { fr: 'Lieu', en: 'Venue' }, { placeholder: { fr: 'Ex. : Lyon, Cité internationale — ou « à trouver »', en: 'E.g. Lyon, Cité internationale — or "to be found"' }, ...g, ...o }),
  PUBLIC_EVENT: o => F.multichoice('PUBLIC_EVENT', { fr: 'Public', en: 'Audience' }, PUBLICS, { default: ['collaborateurs'], ...g, ...o }),
  OBJECTIF_EVENT: o => F.text('OBJECTIF_EVENT', { fr: 'Objectif de l\'événement', en: 'Event goal' }, {
    promptLabel: { fr: 'Objectif', en: 'Goal' },
    placeholder: { fr: 'Ex. : fédérer les équipes après la fusion', en: 'E.g. bring teams together after the merger' },
    ...g,
    ...o
  }),
  BUDGET_EVENT: o => F.text('BUDGET_EVENT', { fr: 'Budget', en: 'Budget' }, { placeholder: { fr: 'Ex. : 25 000 € HT', en: 'E.g. €25,000 excl. VAT' }, ...g, ...o })
}

/** Champs de l'événement à reprendre, dans l'ordre donné ; `required` liste ceux qui deviennent obligatoires. */
export function eventFields (keys, { required = [] } = {}) {
  return keys.map(key => EVENT[key](required.includes(key) ? { required: true } : {}))
}

export const ALL_EVENT_KEYS = Object.keys(EVENT)

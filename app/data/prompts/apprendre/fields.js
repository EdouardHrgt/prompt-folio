/**
 * Champs et règles partagés du domaine Apprendre & former (niveau 2 de la bibliothèque de champs).
 */
import { F } from '../fields.js'
import { is } from '../helpers.js'

const NIVEAUX = [
  { value: 'decouverte', label: { fr: 'Découverte', en: 'Just starting' }, prompt: { fr: 'découverte (je n\'y connais rien)', en: 'just starting (I know nothing about it)' } },
  { value: 'debutant', label: { fr: 'Débutant', en: 'Beginner' }, prompt: { fr: 'débutant', en: 'beginner' } },
  { value: 'intermediaire', label: { fr: 'Intermédiaire', en: 'Intermediate' }, prompt: { fr: 'intermédiaire', en: 'intermediate' } },
  { value: 'avance', label: { fr: 'Avancé', en: 'Advanced' }, prompt: { fr: 'avancé', en: 'advanced' } }
]

const CONTEXTES = [
  { value: '', label: { fr: 'Non précisé', en: 'Not specified' } },
  { value: 'scolaire', label: { fr: 'Scolaire', en: 'School' }, prompt: { fr: 'scolaire', en: 'school' } },
  { value: 'superieur', label: { fr: 'Études supérieures', en: 'Higher education' }, prompt: { fr: 'études supérieures', en: 'higher education' } },
  { value: 'pro', label: { fr: 'Professionnel', en: 'Professional' }, prompt: { fr: 'professionnel', en: 'professional' } },
  { value: 'perso', label: { fr: 'Curiosité personnelle', en: 'Personal interest' }, prompt: { fr: 'curiosité personnelle', en: 'personal interest' } }
]

const CLASSES = [
  ['6e', '6e (Year 7)'], ['5e', '5e (Year 8)'], ['4e', '4e (Year 9)'], ['3e', '3e (Year 10)'],
  ['Seconde', 'Seconde (Year 11)'], ['Première', 'Première (Year 12)'], ['Terminale', 'Terminale (Year 13)'],
  ['Licence 1', 'Bachelor, year 1'], ['Licence 2', 'Bachelor, year 2'], ['Licence 3', 'Bachelor, year 3'],
  ['BTS / BUT', 'Vocational degree (BTS / BUT)'], ['Master', 'Master\'s'], ['Prépa / grande école', 'Preparatory class / grande école']
].map(([fr, en]) => ({ value: fr, label: { fr, en }, prompt: { fr, en } }))
CLASSES.unshift({ value: '', label: { fr: 'Non précisé', en: 'Not specified' } })

export const scolaire = is('CONTEXTE_APP', 'scolaire', 'superieur')

export const LEARN = {
  sujet: (o = {}) => F.text('SUJET_APP', { fr: 'Sujet', en: 'Topic' }, {
    required: true,
    placeholder: { fr: 'Ex. : les intérêts composés, le passé composé en espagnol', en: 'E.g. compound interest, the Spanish past tense' },
    ...o
  }),
  niveau: (o = {}) => F.choice('chips', 'NIVEAU_APP', { fr: 'Votre niveau', en: 'Your level' }, NIVEAUX, {
    default: 'debutant',
    promptLabel: { fr: 'Mon niveau', en: 'My level' },
    ...o
  }),
  contexte: (o = {}) => F.choice('chips', 'CONTEXTE_APP', { fr: 'Contexte', en: 'Context' }, CONTEXTES, { required: false, ...o }),
  classe: (o = {}) => F.choice('select', 'CLASSE', { fr: 'Niveau scolaire', en: 'School year' }, CLASSES, {
    required: false,
    default: '',
    showIf: scolaire,
    ...o
  })
}

export const learnerFields = () => [LEARN.niveau(), LEARN.contexte(), LEARN.classe()]
export const LEARNER_KEYS = ['NIVEAU_APP', 'CONTEXTE_APP', 'CLASSE']

/** Exactitude : rien d'inventé. */
export const accuracyRule = {
  fr: '- N\'invente aucun fait, date, formule ni référence. En cas de doute, dis-le clairement plutôt que d\'affirmer.',
  en: '- Do not invent any fact, date, formula or reference. If unsure, say so clearly rather than asserting.'
}
/** Vocabulaire adapté au niveau. */
export const levelRule = {
  fr: '- Adapte le vocabulaire au niveau indiqué ; explique chaque terme technique la première fois qu\'il apparaît.',
  en: '- Match the vocabulary to the stated level; explain each technical term the first time it appears.'
}
/** Scolaire : aider à apprendre, pas faire le devoir. */
export const homeworkRule = {
  fr: '- Contexte scolaire : aide-moi à comprendre et à m\'entraîner, mais ne rédige pas un devoir à ma place ; si on te donne un sujet de devoir, guide-moi par étapes et par questions.',
  en: '- School context: help me understand and practise, but do not write homework for me; if given a homework question, guide me with steps and questions.',
  when: scolaire
}

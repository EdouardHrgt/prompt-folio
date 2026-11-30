/**
 * Champs et règles partagés du domaine Vie perso (niveau 2 de la bibliothèque de champs).
 *   ...peopleFields()  →  adultes, enfants, âges des enfants (si enfants)
 */
import { F } from '../fields.js'
import { filled } from '../helpers.js'

const g = { group: 'participants' }
export const hasChildren = v => Number(v.ENFANTS) > 0

export const ALLERGIES = [
  ['sans-gluten', 'Sans gluten', 'Gluten-free'],
  ['sans-lactose', 'Sans lactose', 'Lactose-free'],
  ['vegetarien', 'Végétarien', 'Vegetarian'],
  ['vegan', 'Vegan', 'Vegan'],
  ['halal', 'Halal', 'Halal'],
  ['sans-porc', 'Sans porc', 'No pork'],
  ['fruits-coque', 'Fruits à coque', 'Tree nuts'],
  ['arachide', 'Arachide', 'Peanuts'],
  ['oeufs', 'Œufs', 'Eggs'],
  ['fruits-mer', 'Fruits de mer', 'Shellfish']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

export const PERSO = {
  adults: (o = {}) => F.number('ADULTES', { fr: 'Adultes', en: 'Adults' }, { min: 0, default: 2, ...g, ...o }),
  children: (o = {}) => F.number('ENFANTS', { fr: 'Enfants', en: 'Children' }, { min: 0, default: 0, ...g, ...o }),
  childrenAges: (o = {}) => F.text('AGES_ENFANTS', { fr: 'Âges des enfants', en: 'Children\'s ages' }, {
    showIf: hasChildren,
    placeholder: { fr: 'Ex. : 4 et 9 ans', en: 'E.g. 4 and 9' },
    ...g,
    ...o
  }),
  allergies: (o = {}) => F.multichoice('ALLERGIES', { fr: 'Allergies et régimes', en: 'Allergies and diets' }, ALLERGIES, {
    help: { fr: 'Plusieurs choix possibles.', en: 'You can pick several.' },
    ...o
  }),
  budget: (o = {}) => F.text('BUDGET_PERSO', { fr: 'Budget', en: 'Budget' }, { placeholder: { fr: 'Ex. : 150 €', en: 'E.g. €150' }, ...o }),
  city: (o = {}) => F.text('VILLE', { fr: 'Ville ou région', en: 'Town or region' }, o)
}

/** Les champs « qui participe » à reprendre dans un template. */
export const peopleFields = () => [PERSO.adults(), PERSO.children(), PERSO.childrenAges()]
export const PEOPLE_KEYS = ['ADULTES', 'ENFANTS', 'AGES_ENFANTS']

/** Règle commune dès qu'il y a de la nourriture. */
export const allergyRule = {
  fr: '- Allergies et régimes à respecter : {{ALLERGIES}}. Aucun ingrédient concerné, même caché (sauce soja et gluten, pesto et fruits à coque, chocolat et lait…). Rappelle de vérifier les étiquettes des produits industriels.',
  en: '- Allergies and diets to respect: {{ALLERGIES}}. No affected ingredient, even hidden (soy sauce and gluten, pesto and nuts, chocolate and milk…). Remind them to check labels on processed products.',
  when: filled('ALLERGIES')
}

/** Ton chaleureux et simple, commun au domaine. */
export const homeTone = {
  fr: '- Ton chaleureux et simple, sans vocabulaire de gestion de projet.',
  en: '- Warm, simple tone, with no project-management jargon.'
}

/**
 * Champs et règles partagés du domaine Management & RH (niveau 2 de la bibliothèque de champs).
 */
import { F } from '../fields.js'

const TAILLES = [
  { value: '', label: { fr: 'Non précisée', en: 'Not specified' } },
  { value: 'tpe', label: { fr: 'TPE', en: 'Micro business' }, prompt: { fr: 'TPE (moins de 10 salariés)', en: 'micro business (under 10 staff)' } },
  { value: 'pme', label: { fr: 'PME', en: 'SME' }, prompt: { fr: 'PME', en: 'SME' } },
  { value: 'grande', label: { fr: 'Grande entreprise', en: 'Large company' }, prompt: { fr: 'grande entreprise', en: 'large company' } },
  { value: 'asso', label: { fr: 'Association / public', en: 'Non-profit / public sector' }, prompt: { fr: 'association ou secteur public', en: 'non-profit or public sector' } }
]

const ANONYMISE = {
  fr: 'Anonymisez avant de coller : noms, détails personnels, informations de santé.',
  en: 'Anonymise before pasting: names, personal details, health information.'
}

export const MGMT = {
  taille: (o = {}) => F.choice('chips', 'TAILLE_ENTREPRISE', { fr: 'Taille de l\'entreprise', en: 'Company size' }, TAILLES, { required: false, ...o }),
  poste: (o = {}) => F.text('POSTE_MR', { fr: 'Poste concerné', en: 'Role concerned' }, {
    required: true,
    placeholder: { fr: 'Ex. : technicien support, équipe de 6', en: 'E.g. support technician, team of 6' },
    ...o
  })
}

export const ANONYMISE_NOTE = ANONYMISE

/** Respect des personnes : les actions et leurs effets, jamais la personnalité. */
export const respectRule = {
  fr: '- Parle des actions et de leurs effets, jamais de la personnalité ni des intentions supposées de la personne.',
  en: '- Talk about actions and their effects, never about the person\'s personality or assumed intentions.'
}
/** Non-discrimination. */
export const fairRule = {
  fr: '- Aucun critère lié à l\'âge, au sexe, à l\'origine, à la situation familiale, à la santé, au handicap ou aux opinions.',
  en: '- No criterion related to age, sex, origin, family situation, health, disability or opinions.'
}
/** Droit du travail : pas de conseil juridique. */
export const legalRule = {
  fr: '- Tu ne donnes pas de conseil juridique : dès qu\'une question touche au droit du travail (sanction, rupture, harcèlement, santé), renvoie vers les RH ou un juriste.',
  en: '- You do not give legal advice: as soon as a question touches employment law (sanction, dismissal, harassment, health), refer to HR or a lawyer.'
}

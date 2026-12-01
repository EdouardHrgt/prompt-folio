/**
 * Champs et règles partagés du domaine Carrière & emploi (niveau 2 de la bibliothèque de champs).
 *   CAREER.poste(), CAREER.secteur(), CAREER.niveau(), CAREER.parcours(), CAREER.offre()
 */
import { F } from '../fields.js'
import { is } from '../helpers.js'

const NIVEAUX = [
  { value: '', label: { fr: 'Non précisé', en: 'Not specified' } },
  { value: 'debutant', label: { fr: 'Débutant', en: 'Entry level' }, prompt: { fr: 'débutant (premier emploi ou moins de 2 ans d\'expérience)', en: 'entry level (first job or under 2 years\' experience)' } },
  { value: 'confirme', label: { fr: 'Confirmé', en: 'Experienced' }, prompt: { fr: 'confirmé', en: 'experienced' } },
  { value: 'senior', label: { fr: 'Senior', en: 'Senior' }, prompt: { fr: 'senior', en: 'senior' } },
  { value: 'reconversion', label: { fr: 'Reconversion', en: 'Career change' }, prompt: { fr: 'en reconversion professionnelle', en: 'changing careers' } }
]

// Rappel affiché sous les champs où l'on colle un CV ou un profil.
const PRIVACY = {
  fr: 'Avant de coller votre CV dans une IA, retirez votre adresse précise, votre téléphone et les noms de tiers.',
  en: 'Before pasting your CV into an AI, remove your exact address, phone number and third parties\' names.'
}

export const CAREER = {
  poste: (o = {}) => F.text('POSTE_VISE', { fr: 'Poste visé', en: 'Target role' }, {
    required: true,
    placeholder: { fr: 'Ex. : cheffe de projet digital', en: 'E.g. digital project manager' },
    ...o
  }),
  secteur: (o = {}) => F.text('SECTEUR_CA', { fr: 'Secteur', en: 'Industry' }, {
    placeholder: { fr: 'Ex. : e-commerce, santé, industrie…', en: 'E.g. e-commerce, healthcare, manufacturing…' },
    ...o
  }),
  niveau: (o = {}) => F.choice('chips', 'NIVEAU_CA', { fr: 'Niveau', en: 'Level' }, NIVEAUX, { required: false, ...o }),
  parcours: (o = {}) => F.textarea('PARCOURS', { fr: 'Votre parcours', en: 'Your background' }, {
    promptLabel: { fr: 'Mon parcours', en: 'My background' },
    help: {
      fr: `Expériences, réalisations chiffrées, compétences, formation… ou votre CV collé. ${PRIVACY.fr}`,
      en: `Experience, quantified achievements, skills, education… or your CV pasted. ${PRIVACY.en}`
    },
    ...o
  }),
  offre: (o = {}) => F.textarea('OFFRE_EMPLOI', { fr: 'L\'offre d\'emploi', en: 'The job ad' }, {
    help: { fr: 'Collez le texte de l\'annonce.', en: 'Paste the text of the ad.' },
    ...o
  })
}

export const PRIVACY_NOTE = PRIVACY
export const reconversion = is('NIVEAU_CA', 'reconversion')

/** Rien d'inventé : les manques sont signalés entre crochets. */
export const noInvention = {
  fr: '- N\'invente aucune expérience, compétence, diplôme ni chiffre. S\'il manque une donnée utile, écris [À COMPLÉTER : …] avec la question à me poser.',
  en: '- Do not invent any experience, skill, degree or figure. If a useful piece of data is missing, write [TO COMPLETE: …] with the question to ask me.'
}

/** Critères de discrimination à l'embauche : jamais de conseil sur ces points. */
export const nonDiscrimination = {
  fr: '- Aucun conseil lié à l\'âge, à la photo, à la situation familiale, à l\'origine ou à la santé : ce ne sont pas des critères de recrutement.',
  en: '- No advice based on age, photo, family situation, origin or health: these are not hiring criteria.'
}

/** Formules creuses à proscrire dans les candidatures. */
export const noCliches = {
  fr: '- Pas de formules creuses (« dynamique et motivé », « force de proposition », « passionné ») : chaque qualité est prouvée par un fait.',
  en: '- No empty phrases ("dynamic and motivated", "team player", "passionate"): every quality is backed by a fact.'
}

/**
 * MR-01 — Fiche de poste (interne) et / ou annonce de recrutement (externe).
 */
import { F } from '../fields.js'
import { fairRule, MGMT } from './fields.js'
import { filled, is, isNot, modeIs } from '../helpers.js'

const LIVRABLES = [
  { value: 'fiche', label: { fr: 'Fiche de poste', en: 'Job description' }, hint: { fr: 'Interne, missions détaillées', en: 'Internal, detailed duties' }, prompt: { fr: 'une fiche de poste (document interne)', en: 'a job description (internal document)' } },
  { value: 'annonce', label: { fr: 'Annonce de recrutement', en: 'Job ad' }, hint: { fr: 'Externe, attractive', en: 'External, appealing' }, prompt: { fr: 'une annonce de recrutement', en: 'a job ad' } },
  { value: 'les-deux', label: { fr: 'Les deux', en: 'Both' }, hint: { fr: 'La fiche, puis l\'annonce qui en découle', en: 'The description, then the ad based on it' }, prompt: { fr: 'une fiche de poste, puis l\'annonce de recrutement qui en découle', en: 'a job description, then the job ad based on it' } }
]

const fiche = isNot('LIVRABLE_MR', 'annonce')
const annonce = isNot('LIVRABLE_MR', 'fiche')

export default {
  id: 'mr-01',
  domain: 'management',
  kinds: ['rediger', 'convaincre'],
  icon: 'scroll-text',
  version: '1.0.0',
  slug: { fr: 'fiche-de-poste-et-annonce', en: 'job-description-and-ad' },
  title: { fr: 'Rédiger une fiche de poste ou une annonce', en: 'Write a job description or ad' },
  summary: {
    fr: 'Missions claires, compétences indispensables séparées des souhaitées, annonce attirante et inclusive.',
    en: 'Clear duties, must-have skills separated from nice-to-haves, an appealing and inclusive job ad.'
  },

  roles: ['recruteur', 'responsable-rh', 'manager'],
  defaultRole: 'recruteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['chaleureux', 'direct', 'formel', 'enthousiaste'] },

  fields: [
    F.choice('cards', 'LIVRABLE_MR', { fr: 'Ce que vous voulez', en: 'What you want' }, LIVRABLES),
    MGMT.poste({ label: { fr: 'Intitulé du poste', en: 'Job title' }, placeholder: { fr: 'Ex. : développeur·se back-end', en: 'E.g. back-end developer' } }),
    MGMT.taille(),
    F.textarea('MISSIONS', { fr: 'Missions principales', en: 'Main duties' }, { required: true }),
    F.tags('COMPETENCES_REQUISES', { fr: 'Compétences indispensables', en: 'Must-have skills' }, {
      help: { fr: '5 au maximum : ce sans quoi la personne ne peut pas réussir.', en: '5 at most: what the person cannot succeed without.' }
    }),
    F.tags('COMPETENCES_SOUHAITEES', { fr: 'Compétences souhaitées', en: 'Nice-to-have skills' }),
    F.textarea('CONDITIONS', { fr: 'Conditions', en: 'Terms' }, {
      help: { fr: 'Contrat, lieu, télétravail, salaire ou fourchette, avantages.', en: 'Contract, location, remote work, salary or range, benefits.' }
    }),
    F.textarea('ATTRAITS', { fr: 'Ce qui rend le poste attirant', en: 'What makes the role appealing' }, {
      showIf: annonce,
      help: { fr: 'L\'équipe, les projets, les valeurs, les perspectives.', en: 'The team, projects, values, prospects.' }
    }),
    F.text('PROCESSUS', { fr: 'Processus de recrutement', en: 'Hiring process' }, {
      showIf: annonce,
      placeholder: { fr: 'Ex. : appel de 20 min, entretien d\'équipe, cas pratique', en: 'E.g. 20-min call, team interview, practical case' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : décrire le poste avec précision et donner envie aux bons profils de postuler, sans décourager les autres par de faux prérequis.',
      en: 'Your mission: describe the role precisely and make the right profiles want to apply, without discouraging others with false requirements.'
    },
    context: [{ fr: 'Je dois rédiger {{LIVRABLE_MR}} pour le poste de {{POSTE_MR}}.', en: 'I need to write {{LIVRABLE_MR}} for the role of {{POSTE_MR}}.' }],
    data: [
      { tag: { fr: 'poste', en: 'role' }, items: ['TAILLE_ENTREPRISE', 'MISSIONS', 'COMPETENCES_REQUISES', 'COMPETENCES_SOUHAITEES', 'CONDITIONS'] },
      { tag: { fr: 'attraits', en: 'appeal' }, items: ['ATTRAITS', 'PROCESSUS'] }
    ],
    task: [
      {
        fr: '1. Fiche de poste : raison d\'être du poste, missions classées par importance, responsabilités et autonomie, interlocuteurs, compétences indispensables et souhaitées, indicateurs de réussite.',
        en: '1. Job description: purpose of the role, duties ranked by importance, responsibilities and autonomy, key contacts, must-have and nice-to-have skills, success indicators.',
        when: fiche
      },
      {
        fr: '2. Annonce : une accroche, la mission en 3 lignes, « Ce que vous ferez », « Ce que nous attendons », « Ce que nous offrons », le processus de recrutement, puis une phrase d\'ouverture invitant toutes les candidatures.',
        en: '2. Job ad: a hook, the mission in 3 lines, "What you will do", "What we expect", "What we offer", the hiring process, then an inclusive line inviting all applications.',
        when: annonce
      },
      { fr: '3. Propose 3 intitulés d\'annonce, du plus classique au plus accrocheur.', en: '3. Suggest 3 job ad titles, from the most standard to the catchiest.', when: annonce }
    ],
    mode: [
      { fr: '- Uniquement les informations fournies.', en: '- Only the information provided.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux compléter une mission ou un attrait évident, étiqueté [À VALIDER].', en: '- You may add an obvious duty or appeal, labelled [TO CONFIRM].', when: modeIs('MIXTE') }
    ],
    format: [{ fr: 'Chaque document dans une section titrée, prêt à copier ; listes à puces courtes.', en: 'Each document in a titled section, ready to copy; short bullet lists.' }],
    constraints: [
      fairRule,
      { fr: '- Intitulé accordé (« H/F ») ou formulation épicène.', en: '- Gender-neutral job title and wording.' },
      { fr: '- 5 compétences indispensables au maximum ; tout le reste va dans « souhaitées ».', en: '- 5 must-have skills at most; everything else goes under "nice to have".' },
      { fr: '- Pas de jargon interne ni de superlatifs vides (« entreprise leader », « environnement stimulant »).', en: '- No internal jargon or empty superlatives ("market leader", "exciting environment").' },
      { fr: '- Le salaire n\'est pas indiqué : signale qu\'une fourchette augmente nettement le nombre de candidatures.', en: '- No salary given: point out that a range markedly increases the number of applications.', when: v => annonce(v) && !/€|\d\s?k|salaire|salary/i.test(v.CONDITIONS || '') }
    ],
    quality: [
      { fr: '- [ ] Aucun critère discriminatoire.', en: '- [ ] No discriminatory criterion.' },
      { fr: '- [ ] Les missions de l\'annonce correspondent à celles de la fiche.', en: '- [ ] The ad\'s duties match the description\'s.', when: is('LIVRABLE_MR', 'les-deux') },
      { fr: '- [ ] Les conditions indiquées sont reprises sans ajout.', en: '- [ ] The stated terms are used without additions.', when: filled('CONDITIONS') }
    ]
  }
}

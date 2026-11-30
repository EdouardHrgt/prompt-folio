/**
 * EV-01 — Organiser un événement : rétroplanning, budget par poste, checklist, risques.
 */
import { F } from '../fields.js'
import { ALL_EVENT_KEYS, eventFields } from './fields.js'
import { csvFormat, filled, formatIs, has, missing, modeIs, strictFormatCheck } from '../helpers.js'

const POINTS = [
  {
    value: 'pmr',
    label: { fr: 'Accessibilité PMR', en: 'Accessibility' },
    rule: { fr: '- Accessibilité : lieu, sanitaires, scène et circulations accessibles aux personnes à mobilité réduite ; prévois-le dans la checklist.', en: '- Accessibility: venue, toilets, stage and circulation accessible to people with reduced mobility; include it in the checklist.' }
  },
  {
    value: 'eco',
    label: { fr: 'Éco-responsable', en: 'Sustainable' },
    rule: { fr: '- Éco-responsabilité : transports bas carbone, restauration locale et de saison, zéro plastique jetable, limitation des impressions et des goodies.', en: '- Sustainability: low-carbon transport, local seasonal catering, no single-use plastic, fewer prints and giveaways.' }
  },
  {
    value: 'alimentation',
    label: { fr: 'Régimes alimentaires', en: 'Dietary needs' },
    rule: { fr: '- Régimes alimentaires : collecte des allergies et régimes à l\'inscription, menus adaptés et étiquetage des plats.', en: '- Dietary needs: collect allergies and diets at registration, adapted menus and labelled dishes.' }
  },
  {
    value: 'securite',
    label: { fr: 'Sécurité', en: 'Safety' },
    rule: { fr: '- Sécurité : capacité du lieu, issues de secours, secouristes et, au-delà d\'un certain public, déclaration aux autorités à vérifier selon la commune.', en: '- Safety: venue capacity, emergency exits, first aiders and, above a certain attendance, notification to local authorities to be checked.' }
  },
  {
    value: 'international',
    label: { fr: 'Participants internationaux', en: 'International attendees' },
    rule: { fr: '- International : traduction ou interprétariat, supports bilingues, voyages et visas à anticiper, fuseaux horaires pour l\'hybride.', en: '- International: translation or interpreting, bilingual materials, travel and visas to plan, time zones for hybrid formats.' }
  }
]

export default {
  id: 'ev-01',
  domain: 'evenementiel',
  kinds: ['organiser'],
  icon: 'calendar-check',
  version: '1.0.0',
  slug: { fr: 'organiser-un-evenement', en: 'plan-an-event' },
  title: { fr: 'Organiser un événement', en: 'Plan an event' },
  summary: {
    fr: 'Rétroplanning par jalons, budget par poste, checklist avec responsables et plans B.',
    en: 'Milestone timeline, budget by item, checklist with owners and backup plans.'
  },

  roles: ['chef-projet-evenementiel', 'regisseur'],
  defaultRole: 'chef-projet-evenementiel',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'LISTE', 'CSV'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    ...eventFields(ALL_EVENT_KEYS, { required: ['OBJECTIF_EVENT'] }),
    F.tags('EQUIPE_ORGA', { fr: 'Équipe d\'organisation', en: 'Organising team' }, {
      help: { fr: 'Nom et rôle, une étiquette par personne.', en: 'Name and role, one tag per person.' },
      placeholder: { fr: 'Ex. : Julie (logistique)', en: 'E.g. Julie (logistics)' }
    }),
    F.tags('PRESTATAIRES', { fr: 'Prestataires déjà retenus', en: 'Suppliers already booked' }, {
      placeholder: { fr: 'Ex. : traiteur Saveurs & Co', en: 'E.g. Taste & Co caterers' }
    }),
    F.multichoice('POINTS_ATTENTION', { fr: 'Points d\'attention', en: 'Points to watch' }, POINTS)
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : bâtir un plan d\'organisation complet et réaliste, où chaque tâche a un responsable et une échéance, et où rien d\'important n\'est oublié.',
      en: 'Your mission: build a complete, realistic plan where every task has an owner and a deadline, and nothing important is forgotten.'
    },
    context: [
      { fr: 'J\'organise l\'événement décrit dans <evenement>.', en: 'I am organising the event described in <event>.' }
    ],
    data: [
      { tag: { fr: 'evenement', en: 'event' }, items: [...ALL_EVENT_KEYS, 'EQUIPE_ORGA', 'PRESTATAIRES'] }
    ],
    task: [
      {
        fr: '1. Résume l\'objectif en une phrase et fixe 2 ou 3 critères de réussite mesurables.',
        en: '1. Sum up the goal in one sentence and set 2 or 3 measurable success criteria.'
      },
      {
        fr: '2. Établis le rétroplanning par jalons (J-90, J-60, J-30, J-15, J-7, J-1, jour J, J+7), adapté à la taille de l\'événement. Pour chaque jalon : les tâches, le responsable et le livrable.',
        en: '2. Build the milestone timeline (D-90, D-60, D-30, D-15, D-7, D-1, event day, D+7), scaled to the event. For each milestone: tasks, owner and deliverable.'
      },
      { fr: '3. Ajoute la date réelle de chaque jalon, à partir de la date de l\'événement.', en: '3. Add the actual date of each milestone, based on the event date.', when: filled('DATE_EVENT') },
      {
        fr: '4. Répartis le budget par poste (lieu, restauration, technique, communication, animation, logistique, imprévus 10 %) en pourcentage et en montant, et calcule le coût par participant.',
        en: '4. Split the budget by item (venue, catering, tech, communications, entertainment, logistics, 10% contingency) as percentages and amounts, and work out the cost per attendee.',
        when: filled('BUDGET_EVENT')
      },
      {
        fr: '4. Estime un budget par poste (lieu, restauration, technique, communication, animation, logistique, imprévus 10 %), en fourchette et par participant, chaque montant marqué [ESTIMATION].',
        en: '4. Estimate a budget by item (venue, catering, tech, communications, entertainment, logistics, 10% contingency), as a range and per attendee, each amount marked [ESTIMATE].',
        when: missing('BUDGET_EVENT')
      },
      {
        fr: '5. Dresse la checklist par catégorie (lieu, restauration, technique, communication, accueil et logistique, sécurité), avec un responsable pour chaque ligne.',
        en: '5. Draw up the checklist by category (venue, catering, tech, communications, welcome and logistics, safety), with an owner for each line.'
      },
      {
        fr: '6. Liste les 5 principaux risques avec leur probabilité, leur impact et le plan B.',
        en: '6. List the 5 main risks with likelihood, impact and plan B.'
      }
    ],
    mode: [
      {
        fr: '- Appuie-toi sur les données fournies. Un responsable ou un prestataire non indiqué s\'écrit [À DÉFINIR] ; tout montant non fourni est marqué [ESTIMATION].',
        en: '- Rely on the data provided. An owner or supplier not given is written [TO BE SET]; any amount not provided is marked [ESTIMATE].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Faits issus des données ; tu peux proposer des idées d\'organisation, étiquetées [PROPOSITION]. Responsable non indiqué : [À DÉFINIR] ; montant non fourni : [ESTIMATION].',
        en: '- Facts from the data; you may suggest organisational ideas, labelled [SUGGESTION]. Owner not given: [TO BE SET]; amount not provided: [ESTIMATE].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      {
        fr: 'Rétroplanning en tableau :\n| Jalon | Date | Tâche | Responsable | Livrable |\nBudget en tableau :\n| Poste | % | Montant |\nChecklist en tableau :\n| Catégorie | Action | Responsable | Échéance |\nRisques en tableau :\n| Risque | Probabilité | Impact | Plan B |',
        en: 'Timeline as a table:\n| Milestone | Date | Task | Owner | Deliverable |\nBudget as a table:\n| Item | % | Amount |\nChecklist as a table:\n| Category | Action | Owner | Deadline |\nRisks as a table:\n| Risk | Likelihood | Impact | Plan B |',
        when: formatIs('TABLEAU')
      },
      { fr: 'Une section par étape, en listes courtes, lisibles d\'un coup d\'œil.', en: 'One section per step, as short lists, readable at a glance.', when: formatIs('LISTE') },
      csvFormat(
        { fr: 'Jalon;Date;Categorie;Tache;Responsable;Livrable', en: 'Milestone;Date;Category;Task;Owner;Deliverable' },
        {
          fr: 'Une tâche par ligne (rétroplanning et checklist réunis), pour un import dans un outil de gestion de tâches. Le budget et les risques ne figurent pas dans le CSV.',
          en: 'One task per row (timeline and checklist combined), for import into a task tool. Budget and risks are not in the CSV.'
        }
      )
    ],
    constraints: [
      ...POINTS.map(p => ({ ...p.rule, when: has('POINTS_ATTENTION', p.value) })),
      { fr: '- Le total du budget correspond exactement au budget indiqué.', en: '- The budget total matches the stated budget exactly.', when: filled('BUDGET_EVENT') }
    ],
    quality: [
      { fr: '- [ ] Chaque tâche a un responsable ou [À DÉFINIR].', en: '- [ ] Every task has an owner or [TO BE SET].' },
      { fr: '- [ ] Les montants du budget s\'additionnent correctement.', en: '- [ ] Budget amounts add up correctly.' },
      strictFormatCheck(['CSV'])
    ]
  }
}

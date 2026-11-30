/**
 * PE-06 — Organiser un déménagement : rétroplanning, démarches, cartons, kit du premier soir.
 */
import { F } from '../fields.js'
import { PEOPLE_KEYS, hasChildren, homeTone, peopleFields } from './fields.js'
import { filled, formatIs, is } from '../helpers.js'

const FORMULES = [
  { value: 'demenageurs', label: { fr: 'Déménageurs', en: 'Removal company' }, prompt: { fr: 'avec des déménageurs', en: 'with a removal company' } },
  { value: 'camion', label: { fr: 'Location de camion', en: 'Hired van' }, prompt: { fr: 'en louant un camion', en: 'with a hired van' } },
  { value: 'amis', label: { fr: 'Avec des amis', en: 'With friends' }, prompt: { fr: 'avec l\'aide d\'amis', en: 'with friends helping' } }
]

const STATUTS = [
  { value: 'locataire', label: { fr: 'Locataire', en: 'Tenant' }, prompt: { fr: 'locataire', en: 'tenant' } },
  { value: 'proprietaire', label: { fr: 'Propriétaire', en: 'Owner' }, prompt: { fr: 'propriétaire', en: 'owner' } }
]

export default {
  id: 'pe-06',
  domain: 'perso',
  kinds: ['organiser'],
  icon: 'truck',
  version: '1.0.0',
  slug: { fr: 'organiser-un-demenagement', en: 'plan-a-move' },
  title: { fr: 'Organiser un déménagement', en: 'Plan a move' },
  summary: {
    fr: 'Rétroplanning de J-60 à J+30, démarches à ne pas oublier, cartons pièce par pièce et kit du premier soir.',
    en: 'Timeline from D-60 to D+30, paperwork not to forget, boxes room by room and a first-night kit.'
  },

  roles: ['coordinateur-demenagement'],
  defaultRole: 'coordinateur-demenagement',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['LISTE', 'TABLEAU'],
  defaults: { MODE: 'MIXTE', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['chaleureux', 'neutre'] },

  fields: [
    F.date('DATE_DEMENAGEMENT', { fr: 'Date du déménagement', en: 'Moving date' }, { required: true }),
    F.text('DEPART', { fr: 'Logement actuel', en: 'Current home' }, {
      placeholder: { fr: 'Ex. : T3 de 65 m², 4e étage sans ascenseur, Lille', en: 'E.g. 2-bed flat, 65 m², 4th floor, no lift, Lille' }
    }),
    F.text('ARRIVEE', { fr: 'Nouveau logement', en: 'New home' }, {
      placeholder: { fr: 'Ex. : maison de 100 m², Nantes', en: 'E.g. 100 m² house, Nantes' }
    }),
    ...peopleFields(),
    F.tags('ANIMAUX', { fr: 'Animaux', en: 'Pets' }, { placeholder: { fr: 'Ex. : un chat', en: 'E.g. a cat' } }),
    F.choice('segmented', 'FORMULE_DEMENAGEMENT', { fr: 'Formule', en: 'How' }, FORMULES),
    F.choice('segmented', 'STATUT', { fr: 'Vous êtes', en: 'You are' }, STATUTS),
    F.toggle('CHANGEMENT_VILLE', { fr: 'Changement de ville', en: 'Moving to another town' }, { default: true })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : transformer un déménagement en une suite d\'étapes simples, sans démarche oubliée.',
      en: 'Your mission: turn a move into a series of simple steps, with no forgotten paperwork.'
    },
    context: [
      { fr: 'Je déménage le {{DATE_DEMENAGEMENT}}, {{FORMULE_DEMENAGEMENT}}. Les détails sont dans <demenagement>.', en: 'I am moving on {{DATE_DEMENAGEMENT}}, {{FORMULE_DEMENAGEMENT}}. Details are in <move>.' }
    ],
    data: [
      { tag: { fr: 'demenagement', en: 'move' }, items: ['DEPART', 'ARRIVEE', ...PEOPLE_KEYS, 'ANIMAUX', 'STATUT'] }
    ],
    task: [
      { fr: '1. Établis le rétroplanning de J-60 à J+30, avec les dates réelles.', en: '1. Draw up the timeline from D-60 to D+30, with actual dates.' },
      {
        fr: '2. Liste les démarches : préavis ou vente, résiliation ou transfert des contrats (énergie, internet, assurance habitation), changement d\'adresse, courrier, état des lieux.',
        en: '2. List the paperwork: notice or sale, cancelling or transferring contracts (energy, internet, home insurance), change of address, mail redirection, inventory check.'
      },
      { fr: '3. Ajoute les démarches liées aux enfants : école, cantine, activités, médecin.', en: '3. Add the children\'s paperwork: school, canteen, activities, doctor.', when: hasChildren },
      { fr: '4. Ajoute les démarches d\'un changement de ville : carte grise, liste électorale, nouveaux professionnels de santé.', en: '4. Add the paperwork for a new town: vehicle registration, electoral roll, new healthcare professionals.', when: filled('CHANGEMENT_VILLE') },
      { fr: '5. Propose le plan des cartons pièce par pièce, avec un système d\'étiquetage simple et une estimation du nombre de cartons.', en: '5. Suggest a room-by-room box plan, with a simple labelling system and an estimated number of boxes.' },
      { fr: '6. Prépare la liste du kit du premier soir (à garder avec soi).', en: '6. Prepare the first-night kit list (to keep with you).' },
      { fr: '7. Prévois l\'organisation des animaux le jour J.', en: '7. Plan for the pets on moving day.', when: filled('ANIMAUX') },
      { fr: '8. Estime le budget du déménagement par poste.', en: '8. Estimate the moving budget by item.' }
    ],
    mode: [
      { fr: '- Une démarche ou un délai que tu n\'es pas sûr de connaître s\'écrit [À VÉRIFIER].', en: '- Any step or deadline you are not sure of is written [TO CHECK].' }
    ],
    format: [
      { fr: 'Une section par étape, en listes cochables.', en: 'One section per step, as tick-box lists.', when: formatIs('LISTE') },
      { fr: 'Rétroplanning en tableau | Quand | Date | À faire |, démarches en tableau | Démarche | Organisme | Quand |, le reste en listes.', en: 'Timeline as a table | When | Date | To do |, paperwork as a table | Step | Organisation | When |, the rest as lists.', when: formatIs('TABLEAU') }
    ],
    constraints: [
      homeTone,
      {
        fr: '- Les délais légaux (préavis, démarches administratives) dépendent de la situation : présente-les « à vérifier selon votre situation », jamais comme certains.',
        en: '- Legal deadlines (notice, admin) depend on the situation: present them as "to check for your situation", never as certain.'
      },
      { fr: '- Locataire : rappelle l\'état des lieux de sortie et la restitution du dépôt de garantie.', en: '- Tenant: mention the move-out inventory and the deposit return.', when: is('STATUT', 'locataire') },
      { fr: '- Les montants sont des estimations : marque-les [ESTIMATION].', en: '- Amounts are estimates: mark them [ESTIMATE].' }
    ],
    quality: [
      { fr: '- [ ] Chaque démarche a une échéance.', en: '- [ ] Every step has a deadline.' },
      { fr: '- [ ] Aucun délai légal n\'est présenté comme certain.', en: '- [ ] No legal deadline is presented as certain.' }
    ]
  }
}

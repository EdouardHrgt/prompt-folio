/**
 * PE-05 — Trouver une idée de cadeau.
 */
import { F } from '../fields.js'
import { PERSO, homeTone } from './fields.js'
import { filled, formatIs, missing, modeIs } from '../helpers.js'

const TYPES = [
  ['objet', 'Objet', 'Object'],
  ['experience', 'Expérience', 'Experience'],
  ['fait-main', 'Fait main', 'Handmade'],
  ['utile', 'Utile', 'Practical'],
  ['commun', 'Cadeau commun', 'Group gift']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

export default {
  id: 'pe-05',
  domain: 'perso',
  kinds: ['imaginer'],
  icon: 'gift',
  version: '1.0.0',
  slug: { fr: 'idee-cadeau', en: 'gift-idea' },
  title: { fr: 'Trouver une idée de cadeau', en: 'Find a gift idea' },
  summary: {
    fr: 'Des idées qui partent de la personne : pourquoi elles lui plairont, une fourchette de prix et un mot pour la carte.',
    en: 'Ideas that start from the person: why they will love it, a price range and a note for the card.'
  },

  roles: ['idees-cadeaux'],
  defaultRole: 'idees-cadeaux',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['LISTE', 'TABLEAU'],
  defaults: { MODE: 'CREATIF', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: ['chaleureux', 'enthousiaste'] },

  fields: [
    F.text('DESTINATAIRE_CADEAU', { fr: 'Pour qui', en: 'Who it is for' }, {
      required: true,
      promptLabel: { fr: 'Destinataire', en: 'Recipient' },
      placeholder: { fr: 'Ex. : mon père, 62 ans', en: 'E.g. my dad, 62' }
    }),
    F.text('OCCASION_CADEAU', { fr: 'Occasion', en: 'Occasion' }, {
      placeholder: { fr: 'Ex. : départ à la retraite', en: 'E.g. retirement' }
    }),
    F.tags('AIME', { fr: 'Ce que la personne aime', en: 'What they love' }, {
      required: true,
      placeholder: { fr: 'Ex. : jardinage', en: 'E.g. gardening' }
    }),
    F.tags('A_DEJA', { fr: 'Ce qu\'elle a déjà', en: 'What they already have' }, {
      help: { fr: 'Pour éviter les doublons.', en: 'To avoid duplicates.' }
    }),
    PERSO.budget({ required: true, placeholder: { fr: 'Ex. : 50 à 80 €', en: 'E.g. €50 to €80' } }),
    F.multichoice('TYPE_CADEAU', { fr: 'Type de cadeau', en: 'Type of gift' }, TYPES, {
      help: { fr: 'Facultatif : sans choix, l\'IA les mélange.', en: 'Optional: with none, the AI mixes them.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : trouver des cadeaux qui montrent qu\'on connaît vraiment la personne.',
      en: 'Your mission: find gifts that show you really know the person.'
    },
    context: [
      { fr: 'Je cherche un cadeau pour la personne décrite dans <personne>.', en: 'I am looking for a gift for the person described in <person>.' }
    ],
    data: [
      { tag: { fr: 'personne', en: 'person' }, items: ['DESTINATAIRE_CADEAU', 'OCCASION_CADEAU', 'AIME', 'A_DEJA', 'BUDGET_PERSO'] }
    ],
    task: [
      { fr: '1. Propose 10 idées, classées par type : {{TYPE_CADEAU}}.', en: '1. Suggest 10 ideas, grouped by type: {{TYPE_CADEAU}}.', when: filled('TYPE_CADEAU') },
      { fr: '1. Propose 10 idées, classées par type (objet, expérience, fait main, utile…).', en: '1. Suggest 10 ideas, grouped by type (object, experience, handmade, practical…).', when: missing('TYPE_CADEAU') },
      { fr: '2. Pour chacune : pourquoi elle plaira à cette personne en particulier, et une fourchette de prix.', en: '2. For each: why it will please this person in particular, and a price range.' },
      { fr: '3. Recommande ton top 3.', en: '3. Recommend your top 3.' },
      { fr: '4. Propose un mot à écrire sur la carte, en 2 phrases.', en: '4. Suggest a note for the card, in 2 sentences.' }
    ],
    mode: [
      { fr: '- Idées sûres, qui plairont à coup sûr (audace {{AUDACE}}/5).', en: '- Safe ideas that are sure to please (boldness {{AUDACE}}/5).', when: modeIs('MIXTE') },
      { fr: '- Idées originales et personnelles (audace {{AUDACE}}/5 : 1 = classique, 5 = très original), loin des cadeaux passe-partout.', en: '- Original, personal ideas (boldness {{AUDACE}}/5: 1 = classic, 5 = very original), far from generic gifts.', when: modeIs('CREATIF') }
    ],
    format: [
      { fr: 'Une liste par type : l\'idée en gras, puis la raison et le prix sur la même ligne.', en: 'One list per type: the idea in bold, then the reason and price on the same line.', when: formatIs('LISTE') },
      { fr: '| Idée | Type | Pourquoi elle plaira | Prix |', en: '| Idea | Type | Why they will love it | Price |', when: formatIs('TABLEAU') }
    ],
    constraints: [
      homeTone,
      { fr: '- Chaque idée respecte le budget ; les prix sont des fourchettes marquées [ESTIMATION].', en: '- Every idea fits the budget; prices are ranges marked [ESTIMATE].' },
      { fr: '- Aucune idée qui reprend ce que la personne a déjà.', en: '- No idea that repeats what the person already has.', when: filled('A_DEJA') },
      { fr: '- Pas de marque ni de boutique précise : décris le type de produit.', en: '- No specific brand or shop: describe the kind of product.' }
    ],
    quality: [
      { fr: '- [ ] Chaque idée est reliée à un goût de la personne.', en: '- [ ] Every idea is linked to one of the person\'s tastes.' }
    ]
  }
}

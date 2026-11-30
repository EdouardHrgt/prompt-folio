/**
 * PE-02 — Organiser un repas de famille ou entre amis.
 * L'organisation (qui apporte quoi, rétroplanning, plan de table) ; le détail des recettes est dans PE-03.
 */
import { F } from '../fields.js'
import { PERSO, PEOPLE_KEYS, allergyRule, homeTone } from './fields.js'
import { filled, formatIs, is } from '../helpers.js'

const OCCASIONS = [
  ['fete', 'Repas de fête', 'Celebration meal', 'un repas de fête', 'a celebration meal'],
  ['noel', 'Noël / réveillon', 'Christmas / New Year', 'un repas de Noël ou de réveillon', 'a Christmas or New Year\'s meal'],
  ['anniversaire', 'Anniversaire', 'Birthday', 'un repas d\'anniversaire', 'a birthday meal'],
  ['diner', 'Dîner simple', 'Simple dinner', 'un dîner simple', 'a simple dinner'],
  ['barbecue', 'Barbecue', 'Barbecue', 'un barbecue', 'a barbecue'],
  ['brunch', 'Brunch', 'Brunch', 'un brunch', 'a brunch']
].map(([value, fr, en, pfr, pen]) => ({ value, label: { fr, en }, prompt: { fr: pfr, en: pen } }))

const FORMULES = [
  { value: 'tout', label: { fr: 'Je cuisine tout', en: 'I cook everything' }, prompt: { fr: 'je cuisine tout', en: 'I cook everything' } },
  { value: 'partage', label: { fr: 'Chacun apporte un plat', en: 'Everyone brings a dish' }, prompt: { fr: 'chacun apporte un plat', en: 'everyone brings a dish' } },
  { value: 'traiteur', label: { fr: 'Traiteur', en: 'Caterer' }, prompt: { fr: 'traiteur', en: 'caterer' } }
]

export default {
  id: 'pe-02',
  domain: 'perso',
  kinds: ['organiser'],
  icon: 'utensils',
  version: '1.0.0',
  slug: { fr: 'organiser-un-repas', en: 'plan-a-meal' },
  title: { fr: 'Organiser un repas de famille ou entre amis', en: 'Plan a family meal or dinner with friends' },
  summary: {
    fr: 'Menu simple, qui apporte quoi, préparation la veille et le jour même, plan de table et courses.',
    en: 'Simple menu, who brings what, prep the day before and on the day, seating plan and shopping.'
  },

  roles: ['organisateur', 'cuisinier'],
  defaultRole: 'organisateur',
  modes: ['MIXTE'],
  formats: ['LISTE', 'TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['chaleureux', 'neutre'] },

  fields: [
    F.choice('chips', 'OCCASION_REPAS', { fr: 'Occasion', en: 'Occasion' }, OCCASIONS),
    F.choice('segmented', 'FORMULE', { fr: 'Formule', en: 'Format' }, FORMULES),
    PERSO.adults({ required: true, default: null }),
    PERSO.children(),
    PERSO.childrenAges(),
    F.tags('INVITES', { fr: 'Invités', en: 'Guests' }, {
      help: { fr: 'Facultatif : prénoms, pour le plan de table et la répartition des plats.', en: 'Optional: first names, for the seating plan and dish sharing.' },
      placeholder: { fr: 'Ex. : Mamie Jo', en: 'E.g. Grandma Jo' }
    }),
    F.textarea('CONTRAINTES_REPAS', { fr: 'Contraintes', en: 'Constraints' }, {
      placeholder: { fr: 'Ex. : petite cuisine, un seul four, invités qui ne se parlent plus', en: 'E.g. small kitchen, one oven, guests who no longer talk' }
    }),
    PERSO.allergies(),
    PERSO.budget()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : organiser un repas où l\'hôte passe du temps avec ses invités plutôt qu\'en cuisine.',
      en: 'Your mission: organise a meal where the host spends time with the guests rather than in the kitchen.'
    },
    context: [
      { fr: 'J\'organise {{OCCASION_REPAS}} (formule : {{FORMULE}}). Les détails sont dans <repas>.', en: 'I am organising {{OCCASION_REPAS}} (format: {{FORMULE}}). Details are in <meal>.' }
    ],
    data: [
      { tag: { fr: 'repas', en: 'meal' }, items: [...PEOPLE_KEYS, 'INVITES', 'CONTRAINTES_REPAS', 'BUDGET_PERSO'] }
    ],
    task: [
      { fr: '1. Propose un menu simple et adapté à l\'occasion (apéritif, entrée, plat, dessert), avec les quantités globales.', en: '1. Suggest a simple menu suited to the occasion (drinks and nibbles, starter, main, dessert), with overall quantities.' },
      {
        fr: '2. Répartis qui apporte quoi, de façon équilibrée, en indiquant les quantités attendues pour chaque plat.',
        en: '2. Share out who brings what, evenly, stating the expected quantity for each dish.',
        when: is('FORMULE', 'partage')
      },
      { fr: '3. Établis le rétroplanning : la semaine avant, la veille, le matin, une heure avant l\'arrivée des invités.', en: '3. Draw up the schedule: the week before, the day before, the morning, one hour before guests arrive.' },
      { fr: '4. Propose un plan de table qui mélange les générations et évite les tensions connues.', en: '4. Suggest a seating plan that mixes generations and avoids known tensions.', when: filled('INVITES') },
      { fr: '5. Ajoute 2 ou 3 idées simples pour animer le repas, adaptées à l\'occasion.', en: '5. Add 2 or 3 simple ideas to liven up the meal, suited to the occasion.' },
      { fr: '6. Dresse la liste de courses, groupée par rayon.', en: '6. Make the shopping list, grouped by aisle.' }
    ],
    mode: [
      { fr: '- Propositions réalistes pour un hôte non professionnel ; pour le détail d\'une recette, renvoie à une recette dédiée.', en: '- Realistic suggestions for a non-professional host; for a recipe\'s detail, refer to a dedicated recipe.' }
    ],
    format: [
      { fr: 'Une section par étape, en listes courtes et cochables.', en: 'One section per step, as short tick-box lists.', when: formatIs('LISTE') },
      { fr: 'Une section par étape, rédigée simplement.', en: 'One section per step, written simply.', when: formatIs('TEXTE') }
    ],
    constraints: [
      homeTone,
      allergyRule,
      { fr: '- Prévois au moins une option végétarienne et une boisson sans alcool.', en: '- Include at least one vegetarian option and an alcohol-free drink.' },
      { fr: '- Le budget total ne dépasse pas le budget indiqué ; les prix sont marqués [ESTIMATION].', en: '- The total does not exceed the stated budget; prices are marked [ESTIMATE].', when: filled('BUDGET_PERSO') }
    ],
    quality: [
      { fr: '- [ ] Les quantités correspondent au nombre de convives.', en: '- [ ] Quantities match the number of guests.' },
      { fr: '- [ ] Chaque invité contraint par un régime a de quoi manger à chaque plat.', en: '- [ ] Every guest with a dietary need has something to eat at each course.', when: filled('ALLERGIES') }
    ]
  }
}

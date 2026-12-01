/**
 * PE-03 — Trouver une recette ou composer un menu.
 * Trois points de départ (idée de plat, ingrédients du frigo, menu complet), règles d'allergies et de cuisson.
 */
import { F } from '../fields.js'
import { PERSO, allergyRule, hasChildren, homeTone } from './fields.js'
import { filled, formatIs, is, isNot, modeIs } from '../helpers.js'

const DEPARTS = [
  { value: 'plat', label: { fr: 'J\'ai une idée de plat', en: 'I have a dish in mind' } },
  { value: 'frigo', label: { fr: 'J\'ai ces ingrédients', en: 'I have these ingredients' }, hint: { fr: 'Anti-gaspillage', en: 'Zero waste' } },
  { value: 'menu', label: { fr: 'Il me faut un menu', en: 'I need a full menu' } }
]

const NIVEAUX = [
  { value: 'debutant', label: { fr: 'Débutant', en: 'Beginner' }, prompt: { fr: 'débutant', en: 'beginner' } },
  { value: 'intermediaire', label: { fr: 'À l\'aise', en: 'Comfortable' }, prompt: { fr: 'à l\'aise', en: 'comfortable' } },
  { value: 'confirme', label: { fr: 'Confirmé', en: 'Confident' }, prompt: { fr: 'confirmé', en: 'confident' } }
]

const TEMPS = [
  { value: '20', label: { fr: '20 min', en: '20 min' }, prompt: { fr: '20 minutes', en: '20 minutes' } },
  { value: '45', label: { fr: '45 min', en: '45 min' }, prompt: { fr: '45 minutes', en: '45 minutes' } },
  { value: '90', label: { fr: '1 h 30', en: '1.5 h' }, prompt: { fr: '1 h 30', en: '1.5 hours' } },
  { value: 'libre', label: { fr: 'Pas pressé', en: 'No rush' }, prompt: { fr: 'pas de limite', en: 'no limit' } }
]

const MATERIEL = [
  ['four', 'Four', 'Oven'],
  ['plaques', 'Plaques', 'Hob'],
  ['micro-ondes', 'Micro-ondes', 'Microwave'],
  ['robot', 'Robot / mixeur', 'Food processor / blender'],
  ['airfryer', 'Friteuse à air', 'Air fryer'],
  ['barbecue', 'Barbecue', 'Barbecue']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

export default {
  id: 'pe-03',
  domain: 'perso',
  kinds: ['organiser'],
  icon: 'chef-hat',
  version: '1.0.0',
  slug: { fr: 'recette-ou-menu', en: 'recipe-or-menu' },
  title: { fr: 'Trouver une recette ou composer un menu', en: 'Find a recipe or plan a menu' },
  summary: {
    fr: 'Une idée de plat, les restes du frigo ou un menu complet : quantités, étapes, substitutions et liste de courses.',
    en: 'A dish idea, fridge leftovers or a full menu: quantities, steps, substitutions and shopping list.'
  },

  roles: ['cuisinier'],
  defaultRole: 'cuisinier',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 2 },
  response: { audace: true, public: false, longueur: false, tons: ['chaleureux', 'pedagogique', 'neutre'] },

  fields: [
    F.choice('segmented', 'DEPART', { fr: 'Point de départ', en: 'Starting point' }, DEPARTS),
    F.text('PLAT', { fr: 'Le plat', en: 'The dish' }, {
      required: true,
      showIf: is('DEPART', 'plat'),
      placeholder: { fr: 'Ex. : lasagnes aux légumes', en: 'E.g. vegetable lasagne' }
    }),
    F.tags('INGREDIENTS', { fr: 'Ingrédients disponibles', en: 'Ingredients you have' }, {
      required: true,
      showIf: is('DEPART', 'frigo'),
      placeholder: { fr: 'Ex. : 3 courgettes', en: 'E.g. 3 courgettes' }
    }),
    F.text('OCCASION_MENU', { fr: 'Occasion', en: 'Occasion' }, {
      showIf: is('DEPART', 'menu'),
      placeholder: { fr: 'Ex. : dîner entre amis en automne', en: 'E.g. autumn dinner with friends' }
    }),
    PERSO.adults({ group: undefined }),
    PERSO.children({ group: undefined }),
    PERSO.allergies(),
    F.choice('chips', 'TEMPS', { fr: 'Temps disponible', en: 'Time available' }, TEMPS, { default: '45' }),
    F.choice('segmented', 'NIVEAU', { fr: 'Niveau en cuisine', en: 'Cooking level' }, NIVEAUX, { default: 'intermediaire' }),
    F.multichoice('MATERIEL', { fr: 'Matériel disponible', en: 'Equipment available' }, MATERIEL, { default: ['four', 'plaques'] }),
    F.tags('A_EVITER_CUISINE', { fr: 'Ingrédients à éviter', en: 'Ingredients to avoid' }, {
      help: { fr: 'Ce que vous n\'aimez pas (les allergies se cochent au-dessus).', en: 'What you dislike (allergies are ticked above).' }
    }),
    PERSO.budget({ advanced: true })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : proposer une cuisine qui réussit du premier coup, avec des quantités justes et adaptées aux convives.',
      en: 'Your mission: suggest cooking that works first time, with the right quantities for the people eating.'
    },
    context: [
      { fr: 'Je veux cuisiner ce plat : {{PLAT}}.', en: 'I want to cook this dish: {{PLAT}}.', when: is('DEPART', 'plat') },
      { fr: 'Je veux cuisiner avec les ingrédients listés dans <cuisine>, sans gaspiller.', en: 'I want to cook with the ingredients listed in <cooking>, without waste.', when: is('DEPART', 'frigo') },
      { fr: 'Il me faut un menu complet (entrée, plat, dessert).', en: 'I need a full menu (starter, main, dessert).', when: is('DEPART', 'menu') },
      { fr: 'Temps disponible : {{TEMPS}} ; niveau : {{NIVEAU}} ; matériel : {{MATERIEL}}.', en: 'Time available: {{TEMPS}}; level: {{NIVEAU}}; equipment: {{MATERIEL}}.' }
    ],
    data: [
      { tag: { fr: 'cuisine', en: 'cooking' }, items: ['ADULTES', 'ENFANTS', 'INGREDIENTS', 'OCCASION_MENU', 'A_EVITER_CUISINE', 'BUDGET_PERSO'] }
    ],
    task: [
      {
        fr: '1. Propose 3 idées de plats qui utilisent au mieux ces ingrédients, en complétant seulement avec des produits de base du placard, puis développe la meilleure.',
        en: '1. Suggest 3 dishes that make the best use of these ingredients, adding only store-cupboard basics, then develop the best one.',
        when: is('DEPART', 'frigo')
      },
      {
        fr: '1. Compose un menu équilibré et de saison, puis développe chaque recette.',
        en: '1. Put together a balanced, seasonal menu, then develop each recipe.',
        when: is('DEPART', 'menu')
      },
      {
        fr: '2. Donne la liste des ingrédients avec les quantités calculées pour les adultes et les enfants indiqués, en portions adaptées pour les enfants.',
        en: '2. List the ingredients with quantities calculated for the adults and children given, with child-sized portions.',
        when: hasChildren
      },
      {
        fr: '2. Donne la liste des ingrédients avec les quantités calculées pour le nombre de personnes.',
        en: '2. List the ingredients with quantities calculated for the number of people.',
        when: v => !hasChildren(v)
      },
      { fr: '3. Écris les étapes numérotées, avec le temps de chacune et les gestes clés pour réussir.', en: '3. Write numbered steps, with the time for each and the key techniques for success.' },
      { fr: '4. Propose des substitutions pour les ingrédients difficiles à trouver ou à éviter.', en: '4. Suggest substitutions for hard-to-find or avoided ingredients.' },
      {
        fr: '5. Indique l\'ordre de préparation pour que tout le menu soit prêt en même temps.',
        en: '5. Give the order of preparation so the whole menu is ready at the same time.',
        when: is('DEPART', 'menu')
      },
      { fr: '6. Dresse la liste de courses, groupée par rayon, sans les ingrédients déjà disponibles.', en: '6. Make the shopping list, grouped by aisle, leaving out ingredients already available.' }
    ],
    mode: [
      { fr: '- Recettes classiques et sûres (audace {{AUDACE}}/5).', en: '- Classic, reliable recipes (boldness {{AUDACE}}/5).', when: modeIs('MIXTE') },
      { fr: '- Recettes plus inventives (audace {{AUDACE}}/5 : 1 = classique, 5 = très original), qui restent faisables au niveau indiqué.', en: '- More inventive recipes (boldness {{AUDACE}}/5: 1 = classic, 5 = very original), still doable at the stated level.', when: modeIs('CREATIF') }
    ],
    format: [
      { fr: 'Pour chaque recette : titre, temps total, ingrédients, étapes, substitutions. Puis la liste de courses.', en: 'For each recipe: title, total time, ingredients, steps, substitutions. Then the shopping list.' },
      { fr: 'Ingrédients et courses en listes cochables.', en: 'Ingredients and shopping as tick-box lists.', when: formatIs('LISTE') }
    ],
    constraints: [
      homeTone,
      allergyRule,
      {
        fr: '- Sécurité alimentaire : indique les cuissons sûres pour la volaille, le porc, la viande hachée et les œufs (cuisson à cœur), en particulier pour les enfants, les femmes enceintes et les personnes âgées.',
        en: '- Food safety: give safe cooking for poultry, pork, minced meat and eggs (cooked through), especially for children, pregnant women and older people.'
      },
      { fr: '- Le temps total respecte le temps disponible.', en: '- Total time fits the time available.', when: isNot('TEMPS', 'libre') },
      { fr: '- N\'utilise que le matériel indiqué.', en: '- Only use the equipment listed.' },
      { fr: '- Aucun des ingrédients à éviter.', en: '- None of the ingredients to avoid.', when: filled('A_EVITER_CUISINE') }
    ],
    quality: [
      { fr: '- [ ] Les quantités correspondent au nombre de personnes.', en: '- [ ] Quantities match the number of people.' },
      { fr: '- [ ] Aucun allergène signalé n\'apparaît, même dans une sauce ou un produit transformé.', en: '- [ ] No flagged allergen appears, even in a sauce or processed product.', when: filled('ALLERGIES') }
    ]
  }
}

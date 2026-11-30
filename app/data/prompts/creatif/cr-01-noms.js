/**
 * CR-01 — Créer des noms (produit, marque, service, projet…).
 * Styles en choix multiple (vide = mélange), contraintes de longueur et de marchés, vérifications à faire.
 */
import { F } from '../fields.js'
import { filled, formatIs, is, missing, modeIs } from '../helpers.js'

const OBJETS = [
  { value: 'produit', label: { fr: 'Produit', en: 'Product' }, prompt: { fr: 'un produit', en: 'a product' } },
  { value: 'marque', label: { fr: 'Marque / entreprise', en: 'Brand / company' }, prompt: { fr: 'une marque ou une entreprise', en: 'a brand or company' } },
  { value: 'service', label: { fr: 'Service', en: 'Service' }, prompt: { fr: 'un service', en: 'a service' } },
  { value: 'application', label: { fr: 'Application', en: 'App' }, prompt: { fr: 'une application', en: 'an app' } },
  { value: 'projet', label: { fr: 'Projet interne', en: 'Internal project' }, prompt: { fr: 'un projet interne', en: 'an internal project' } },
  { value: 'evenement', label: { fr: 'Événement', en: 'Event' }, prompt: { fr: 'un événement', en: 'an event' } }
]

const STYLES = [
  { value: 'descriptif', label: { fr: 'Descriptif', en: 'Descriptive' }, prompt: { fr: 'descriptif (dit ce que c\'est)', en: 'descriptive (says what it is)' } },
  { value: 'evocateur', label: { fr: 'Évocateur', en: 'Evocative' }, prompt: { fr: 'évocateur (suggère un bénéfice ou une émotion)', en: 'evocative (suggests a benefit or feeling)' } },
  { value: 'invente', label: { fr: 'Inventé', en: 'Invented' }, prompt: { fr: 'inventé (mot nouveau)', en: 'invented (new word)' } },
  { value: 'metaphore', label: { fr: 'Métaphore', en: 'Metaphor' }, prompt: { fr: 'métaphore (image empruntée à un autre univers)', en: 'metaphor (image borrowed from another world)' } },
  { value: 'acronyme', label: { fr: 'Acronyme', en: 'Acronym' }, prompt: { fr: 'acronyme prononçable', en: 'pronounceable acronym' } },
  { value: 'etranger', label: { fr: 'Mot étranger', en: 'Foreign word' }, prompt: { fr: 'mot d\'une autre langue', en: 'word from another language' } }
]

const LONGUEURS = [
  { value: 'libre', label: { fr: 'Libre', en: 'Any' }, prompt: { fr: 'libre', en: 'any length' } },
  { value: 'court', label: { fr: 'Moins de 10 lettres', en: 'Under 10 letters' }, prompt: { fr: 'moins de 10 lettres', en: 'under 10 letters' } },
  { value: 'tres-court', label: { fr: 'Très court (1 ou 2 syllabes)', en: 'Very short (1 or 2 syllables)' }, prompt: { fr: '1 ou 2 syllabes', en: '1 or 2 syllables' } }
]

const MARCHES = [
  { value: 'france', label: { fr: 'France / francophone', en: 'French-speaking' }, prompt: { fr: 'francophone', en: 'French-speaking' } },
  { value: 'international', label: { fr: 'International', en: 'International' }, prompt: { fr: 'international', en: 'international' } }
]

export default {
  id: 'cr-01',
  domain: 'creatif',
  kinds: ['imaginer'],
  icon: 'signature',
  version: '1.0.0',
  slug: { fr: 'creer-des-noms', en: 'create-names' },
  title: { fr: 'Créer des noms', en: 'Create names' },
  summary: {
    fr: 'Produit, marque, service ou projet : des noms classés par style, un top 3 argumenté et les vérifications à faire.',
    en: 'Product, brand, service or project: names grouped by style, a reasoned top 3 and the checks to run.'
  },

  roles: ['naming', 'strategiste-marque', 'concepteur'],
  defaultRole: 'naming',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TABLEAU', 'LISTE'],
  defaults: { MODE: 'CREATIF', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: null },

  fields: [
    F.choice('chips', 'OBJET_NOM', { fr: 'Que faut-il nommer ?', en: 'What needs a name?' }, OBJETS),
    F.textarea('DESCRIPTION_NOM', { fr: 'Ce que c\'est et pour qui', en: 'What it is and who it is for' }, {
      required: true,
      promptLabel: { fr: 'Description', en: 'Description' },
      placeholder: { fr: 'Ex. : application de covoiturage entre voisins, pour les zones rurales', en: 'E.g. a car-sharing app between neighbours, for rural areas' }
    }),
    F.tags('IMPRESSIONS', { fr: 'Impressions à évoquer', en: 'Impressions to convey' }, {
      placeholder: { fr: 'Ex. : entraide', en: 'E.g. mutual help' }
    }),
    F.multichoice('STYLES_NOM', { fr: 'Styles de noms', en: 'Name styles' }, STYLES, {
      help: { fr: 'Plusieurs choix possibles ; sans choix, l\'IA les mélange.', en: 'You can pick several; with none, the AI mixes them.' }
    }),
    F.choice('chips', 'LONGUEUR_NOM', { fr: 'Longueur', en: 'Length' }, LONGUEURS),
    F.choice('segmented', 'MARCHE', { fr: 'Marché', en: 'Market' }, MARCHES),
    F.tags('A_EVITER_NOM', { fr: 'Mots ou noms à éviter', en: 'Words or names to avoid' }, {
      help: { fr: 'Noms de concurrents, mots trop vus dans votre secteur…', en: 'Competitors\' names, overused words in your sector…' }
    }),
    F.slider('NB_NOMS', { fr: 'Nombre de propositions', en: 'Number of suggestions' }, { min: 10, max: 30, default: 15 })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : proposer des noms qui marquent, qui se disent facilement et qui racontent quelque chose, puis aider à choisir.',
      en: 'Your mission: suggest names that stick, are easy to say and mean something, then help choose.'
    },
    context: [
      { fr: 'Je cherche un nom pour {{OBJET_NOM}}. Le brief se trouve dans <brief>.', en: 'I need a name for {{OBJET_NOM}}. The brief is in <brief>.' }
    ],
    data: [
      { tag: { fr: 'brief', en: 'brief' }, items: ['DESCRIPTION_NOM', 'IMPRESSIONS', 'STYLES_NOM', 'LONGUEUR_NOM', 'MARCHE', 'A_EVITER_NOM'] }
    ],
    task: [
      { fr: '1. Dégage en une phrase ce que le nom doit faire ressentir, à partir du brief.', en: '1. Sum up in one sentence what the name must convey, based on the brief.' },
      {
        fr: '2. Propose {{NB_NOMS}} noms, groupés par style, en variant les styles.',
        en: '2. Suggest {{NB_NOMS}} names, grouped by style, varying the styles.',
        when: missing('STYLES_NOM')
      },
      {
        fr: '2. Propose {{NB_NOMS}} noms, répartis entre les styles demandés.',
        en: '2. Suggest {{NB_NOMS}} names, spread across the requested styles.',
        when: filled('STYLES_NOM')
      },
      {
        fr: '3. Pour chaque nom : l\'idée derrière en une ligne, et un risque éventuel (prononciation, confusion, sens gênant).',
        en: '3. For each name: the idea behind it in one line, and any risk (pronunciation, confusion, awkward meaning).'
      },
      {
        fr: '4. Vérifie que chaque nom se prononce facilement en anglais et n\'a pas de sens gênant dans les principales langues européennes.',
        en: '4. Check that each name is easy to pronounce in English and has no awkward meaning in the main European languages.',
        when: is('MARCHE', 'international')
      },
      {
        fr: '5. Recommande ton top 3 en expliquant pourquoi, au regard du brief.',
        en: '5. Recommend your top 3 and explain why, against the brief.'
      },
      {
        fr: '6. Liste les vérifications à faire avant de choisir : nom de domaine, marque déjà déposée (INPI en France, EUIPO pour l\'Union européenne), usage par un concurrent, sens dans d\'autres langues.',
        en: '6. List the checks to run before choosing: domain name, existing trademark (national office, EUIPO for the EU), use by a competitor, meaning in other languages.'
      }
    ],
    mode: [
      {
        fr: '- Noms solides et lisibles, créativité mesurée (audace {{AUDACE}}/5). Chaque nom se justifie par le brief.',
        en: '- Solid, readable names, measured creativity (boldness {{AUDACE}}/5). Every name is justified by the brief.',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Explore largement avec une audace de {{AUDACE}}/5 (1 = sûr, 5 = disruptif) et évite les clichés de la catégorie. Chaque nom se justifie en une ligne.',
        en: '- Explore widely with boldness {{AUDACE}}/5 (1 = safe, 5 = disruptive) and avoid the category\'s clichés. Every name is justified in one line.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: '| Nom | Style | Idée | Risque |', en: '| Name | Style | Idea | Risk |', when: formatIs('TABLEAU') },
      { fr: 'Une liste par style : le nom en gras, puis l\'idée et le risque sur la même ligne.', en: 'One list per style: the name in bold, then the idea and the risk on the same line.', when: formatIs('LISTE') },
      { fr: 'Puis le top 3 et les vérifications à faire.', en: 'Then the top 3 and the checks to run.' }
    ],
    constraints: [
      { fr: '- Tu ne peux pas vérifier la disponibilité d\'un nom : n\'affirme jamais qu\'il est libre, marque-le [À VÉRIFIER].', en: '- You cannot check whether a name is available: never claim it is free, mark it [TO CHECK].' },
      { fr: '- Aucun nom qui reprend ou imite celui d\'une marque connue.', en: '- No name that copies or imitates a well-known brand.' },
      { fr: '- Aucun des mots à éviter, même déformé.', en: '- None of the words to avoid, even altered.', when: filled('A_EVITER_NOM') }
    ],
    quality: [
      { fr: '- [ ] Le nombre de noms demandé est respecté.', en: '- [ ] The requested number of names is met.' },
      { fr: '- [ ] La longueur demandée est respectée.', en: '- [ ] The requested length is met.', when: v => v.LONGUEUR_NOM !== 'libre' },
      { fr: '- [ ] Aucun nom n\'est présenté comme disponible.', en: '- [ ] No name is presented as available.' }
    ]
  }
}

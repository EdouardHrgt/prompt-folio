/**
 * CR-05 — Créer un logo et une identité visuelle.
 * Trois pistes créatives, un brief pour graphiste et des prompts d'exploration pour un générateur d'images.
 */
import { F } from '../fields.js'
import { CREA, imageToolRules, ipRule } from './fields.js'
import { PROFILES } from '../vente/fields.js'
import { filled, formatIs, is, isNot, modeIs } from '../helpers.js'

const TYPES_LOGO = [
  { value: 'logotype', label: { fr: 'Nom stylisé', en: 'Wordmark' }, prompt: { fr: 'nom stylisé (logotype)', en: 'wordmark' } },
  { value: 'symbole', label: { fr: 'Symbole', en: 'Symbol' }, prompt: { fr: 'symbole seul ou avec le nom', en: 'symbol, alone or with the name' } },
  { value: 'monogramme', label: { fr: 'Monogramme', en: 'Monogram' }, prompt: { fr: 'monogramme (initiales)', en: 'monogram (initials)' } },
  { value: 'embleme', label: { fr: 'Emblème', en: 'Emblem' }, prompt: { fr: 'emblème (nom intégré dans une forme)', en: 'emblem (name inside a shape)' } }
]

const STYLES = [
  { value: 'minimaliste', label: { fr: 'Minimaliste', en: 'Minimalist' }, prompt: { fr: 'minimaliste', en: 'minimalist' } },
  { value: 'artisanal', label: { fr: 'Artisanal', en: 'Handcrafted' }, prompt: { fr: 'artisanal', en: 'handcrafted' } },
  { value: 'tech', label: { fr: 'Technologique', en: 'Tech' }, prompt: { fr: 'technologique', en: 'tech' } },
  { value: 'luxe', label: { fr: 'Luxe', en: 'Luxury' }, prompt: { fr: 'luxe', en: 'luxury' } },
  { value: 'ludique', label: { fr: 'Ludique', en: 'Playful' }, prompt: { fr: 'ludique', en: 'playful' } },
  { value: 'institutionnel', label: { fr: 'Institutionnel', en: 'Institutional' }, prompt: { fr: 'institutionnel', en: 'institutional' } }
]

const SUPPORTS = [
  { value: 'site', label: { fr: 'Site web', en: 'Website' }, prompt: { fr: 'site web', en: 'website' } },
  { value: 'reseaux', label: { fr: 'Réseaux sociaux', en: 'Social media' }, prompt: { fr: 'réseaux sociaux (avatar rond)', en: 'social media (round avatar)' } },
  { value: 'enseigne', label: { fr: 'Enseigne', en: 'Signage' }, prompt: { fr: 'enseigne', en: 'signage' } },
  { value: 'emballage', label: { fr: 'Emballage', en: 'Packaging' }, prompt: { fr: 'emballage', en: 'packaging' } },
  { value: 'vetements', label: { fr: 'Vêtements', en: 'Clothing' }, prompt: { fr: 'vêtements (broderie)', en: 'clothing (embroidery)' } },
  { value: 'imprimes', label: { fr: 'Documents imprimés', en: 'Print' }, prompt: { fr: 'documents imprimés', en: 'printed documents' } }
]

export default {
  id: 'cr-05',
  domain: 'creatif',
  kinds: ['imaginer'],
  icon: 'palette',
  version: '1.0.0',
  slug: { fr: 'logo-et-identite-visuelle', en: 'logo-and-visual-identity' },
  title: { fr: 'Créer un logo et une identité visuelle', en: 'Create a logo and visual identity' },
  summary: {
    fr: 'Trois pistes créatives (symbole, typographie, palette), un brief pour graphiste et des prompts pour explorer en images.',
    en: 'Three creative routes (symbol, typeface, palette), a designer brief and prompts to explore visually.'
  },

  roles: ['designer-marque', 'directeur-artistique', 'strategiste-marque'],
  defaultRole: 'designer-marque',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE'],
  defaults: { MODE: 'CREATIF', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: null },

  fields: [
    F.text('NOM_MARQUE', { fr: 'Nom de la marque', en: 'Brand name' }, {
      required: true,
      placeholder: { fr: 'Ex. : Atelier Lumen', en: 'E.g. Lumen Studio' }
    }),
    F.textarea('ACTIVITE', { fr: 'Activité', en: 'Business' }, {
      required: true,
      placeholder: { fr: 'Ex. : studio de design d\'intérieur pour les restaurants', en: 'E.g. interior design studio for restaurants' }
    }),
    F.combobox('CIBLE_LOGO', { fr: 'Public visé', en: 'Target audience' }, {
      options: [
        ...PROFILES.map(p => ({ value: p.fr, label: p })),
        { value: 'Professionnels', label: { fr: 'Professionnels', en: 'Businesses' } }
      ]
    }),
    F.tags('PERSONNALITE', { fr: 'Personnalité de la marque', en: 'Brand personality' }, {
      placeholder: { fr: 'Ex. : chaleureuse', en: 'E.g. warm' }
    }),
    F.tags('CONCURRENTS_LOGO', { fr: 'Concurrents', en: 'Competitors' }, {
      help: { fr: 'Pour s\'en démarquer, pas pour les imiter.', en: 'To stand apart from them, not to copy them.' }
    }),
    F.multichoice('TYPE_LOGO', { fr: 'Type de logo', en: 'Logo type' }, TYPES_LOGO, {
      help: { fr: 'Facultatif : sans choix, l\'IA propose le plus adapté pour chaque piste.', en: 'Optional: with none, the AI suggests the best fit for each route.' }
    }),
    F.choice('chips', 'STYLE_LOGO', { fr: 'Style', en: 'Style' }, STYLES),
    F.tags('COULEURS_AIMEES', { fr: 'Couleurs aimées', en: 'Colours you like' }),
    F.tags('COULEURS_EVITEES', { fr: 'Couleurs à éviter', en: 'Colours to avoid' }),
    F.multichoice('SUPPORTS_LOGO', { fr: 'Supports', en: 'Where it will be used' }, SUPPORTS, { default: ['site', 'reseaux'] }),
    CREA.imageTool({ label: { fr: 'Outil pour explorer en images', en: 'Tool to explore visually' } })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : proposer des pistes d\'identité visuelle simples, distinctives et durables, qui traduisent la personnalité de la marque.',
      en: 'Your mission: suggest visual identity routes that are simple, distinctive and lasting, and that express the brand\'s personality.'
    },
    context: [
      { fr: 'Je veux créer le logo et l\'identité visuelle de la marque décrite dans <marque>, dans un style {{STYLE_LOGO}}.', en: 'I want to create the logo and visual identity for the brand described in <brand>, in a {{STYLE_LOGO}} style.' }
    ],
    data: [
      { tag: { fr: 'marque', en: 'brand' }, items: ['NOM_MARQUE', 'ACTIVITE', 'CIBLE_LOGO', 'PERSONNALITE', 'CONCURRENTS_LOGO', 'TYPE_LOGO', 'COULEURS_AIMEES', 'COULEURS_EVITEES', 'SUPPORTS_LOGO'] }
    ],
    task: [
      { fr: '1. Résume en une phrase ce que l\'identité doit exprimer, et ce qui doit la distinguer des concurrents.', en: '1. Sum up in one sentence what the identity must express, and what must set it apart from competitors.' },
      {
        fr: '2. Propose 3 pistes créatives différentes. Pour chacune : le concept en une phrase, le type de logo, le symbole ou le traitement du nom, la typographie (style et exemples de polices libres de droits), une palette de 3 à 5 couleurs avec leurs codes hexadécimaux, et ce que la piste risque.',
        en: '2. Suggest 3 different creative routes. For each: the concept in one sentence, the logo type, the symbol or treatment of the name, the typography (style and examples of free fonts), a palette of 3 to 5 colours with hex codes, and the route\'s risk.'
      },
      { fr: '3. Décris comment chaque piste se décline sur les supports : {{SUPPORTS_LOGO}}.', en: '3. Describe how each route adapts to the supports: {{SUPPORTS_LOGO}}.', when: filled('SUPPORTS_LOGO') },
      {
        fr: '4. Rédige un brief prêt à transmettre à un graphiste : contexte, personnalité, contraintes, pistes, livrables attendus (fichiers vectoriels, versions couleur et noir et blanc, version réduite).',
        en: '4. Write a brief ready to hand to a designer: context, personality, constraints, routes, expected deliverables (vector files, colour and black-and-white versions, small-size version).'
      },
      {
        fr: '5. Pour chaque piste, rédige un prompt d\'exploration pour {{OUTIL_IMAGE}} : logo en aplat, fond uni, sans texte.',
        en: '5. For each route, write an exploration prompt for {{OUTIL_IMAGE}}: flat logo, plain background, no text.',
        when: isNot('OUTIL_IMAGE', 'ideogram')
      },
      {
        fr: '5. Pour chaque piste, rédige un prompt d\'exploration pour Ideogram : logo en aplat, fond uni, avec le nom de la marque écrit exactement entre guillemets.',
        en: '5. For each route, write an exploration prompt for Ideogram: flat logo, plain background, with the brand name written exactly in quotes.',
        when: is('OUTIL_IMAGE', 'ideogram')
      },
      {
        fr: '6. Termine par une liste de contrôle : lisible en très petit (16 pixels), version noir et blanc, pas de dégradé indispensable, marque à vérifier avant dépôt.',
        en: '6. End with a checklist: readable at very small size (16 pixels), black-and-white version, no essential gradient, trademark to check before filing.'
      }
    ],
    mode: [
      {
        fr: '- Pistes sobres et applicables rapidement, créativité mesurée (audace {{AUDACE}}/5).',
        en: '- Restrained routes that can be applied quickly, measured creativity (boldness {{AUDACE}}/5).',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Explore avec une audace de {{AUDACE}}/5 (1 = sûr, 5 = disruptif) : une des trois pistes peut prendre un vrai risque, les deux autres restent solides.',
        en: '- Explore with boldness {{AUDACE}}/5 (1 = safe, 5 = disruptive): one of the three routes may take a real risk, the other two stay solid.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: 'Une section par piste avec intertitres, puis le brief, les prompts (chacun dans un bloc de code) et la liste de contrôle.', en: 'One section per route with headings, then the brief, the prompts (each in a code block) and the checklist.', when: formatIs('TEXTE') },
      { fr: 'Chaque piste en liste courte, puis le brief, les prompts (chacun dans un bloc de code) et la liste de contrôle.', en: 'Each route as a short list, then the brief, the prompts (each in a code block) and the checklist.', when: formatIs('LISTE') }
    ],
    constraints: [
      { fr: '- Un logo reste simple : une idée, deux couleurs principales au plus, reconnaissable en noir et blanc.', en: '- A logo stays simple: one idea, two main colours at most, recognisable in black and white.' },
      { fr: '- Aucune des couleurs à éviter.', en: '- None of the colours to avoid.', when: filled('COULEURS_EVITEES') },
      ...imageToolRules,
      ipRule
    ],
    quality: [
      { fr: '- [ ] Les 3 pistes sont réellement différentes.', en: '- [ ] The 3 routes are genuinely different.' },
      { fr: '- [ ] Chaque palette a des codes hexadécimaux.', en: '- [ ] Every palette has hex codes.' },
      { fr: '- [ ] Aucune piste ne ressemble au logo d\'un concurrent cité.', en: '- [ ] No route resembles a named competitor\'s logo.', when: filled('CONCURRENTS_LOGO') }
    ]
  }
}

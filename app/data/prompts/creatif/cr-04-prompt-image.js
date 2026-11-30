/**
 * CR-04 — Créer un prompt d'image.
 * L'IA conversationnelle rédige des prompts optimisés pour le générateur d'images choisi
 * (syntaxe propre à chaque outil, voir imageToolRules).
 */
import { F } from '../fields.js'
import { CREA, imageToolRules, ipRule } from './fields.js'
import { filled, formatIs, is } from '../helpers.js'

const USAGES = [
  { value: 'article', label: { fr: 'Illustration d\'article', en: 'Article illustration' }, prompt: { fr: 'une illustration d\'article', en: 'an article illustration' } },
  { value: 'reseaux', label: { fr: 'Visuel réseaux sociaux', en: 'Social media visual' }, prompt: { fr: 'un visuel pour les réseaux sociaux', en: 'a social media visual' } },
  { value: 'banniere', label: { fr: 'Bannière de site', en: 'Website banner' }, prompt: { fr: 'une bannière de site web', en: 'a website banner' } },
  { value: 'produit', label: { fr: 'Photo produit', en: 'Product shot' }, prompt: { fr: 'une photo de produit', en: 'a product shot' } },
  { value: 'affiche', label: { fr: 'Affiche', en: 'Poster' }, prompt: { fr: 'une affiche', en: 'a poster' } },
  { value: 'decor', label: { fr: 'Décor / fond', en: 'Background' }, prompt: { fr: 'un décor ou un fond', en: 'a background' } }
]

const STYLES = [
  { value: 'photo', label: { fr: 'Photo réaliste', en: 'Realistic photo' }, prompt: { fr: 'photographie réaliste', en: 'realistic photography' } },
  { value: 'illustration', label: { fr: 'Illustration', en: 'Illustration' }, prompt: { fr: 'illustration', en: 'illustration' } },
  { value: '3d', label: { fr: '3D', en: '3D' }, prompt: { fr: 'rendu 3D', en: '3D render' } },
  { value: 'aquarelle', label: { fr: 'Aquarelle', en: 'Watercolour' }, prompt: { fr: 'aquarelle', en: 'watercolour' } },
  { value: 'aplat', label: { fr: 'Dessin à plat', en: 'Flat design' }, prompt: { fr: 'dessin en aplats (flat design)', en: 'flat design' } },
  { value: 'croquis', label: { fr: 'Croquis', en: 'Sketch' }, prompt: { fr: 'croquis', en: 'sketch' } },
  { value: 'cinema', label: { fr: 'Cinématographique', en: 'Cinematic' }, prompt: { fr: 'rendu cinématographique', en: 'cinematic' } }
]

const CADRAGES = [
  { value: '', label: { fr: 'Au choix', en: 'Any' } },
  { value: 'gros-plan', label: { fr: 'Gros plan', en: 'Close-up' }, prompt: { fr: 'gros plan', en: 'close-up' } },
  { value: 'plan-moyen', label: { fr: 'Plan moyen', en: 'Medium shot' }, prompt: { fr: 'plan moyen', en: 'medium shot' } },
  { value: 'plan-large', label: { fr: 'Plan large', en: 'Wide shot' }, prompt: { fr: 'plan large', en: 'wide shot' } },
  { value: 'dessus', label: { fr: 'Vue de dessus', en: 'Top-down view' }, prompt: { fr: 'vue de dessus', en: 'top-down view' } }
]

const FORMATS_IMAGE = [
  { value: '1:1', label: { fr: 'Carré 1:1', en: 'Square 1:1' }, prompt: { fr: 'carré (1:1)', en: 'square (1:1)' } },
  { value: '4:5', label: { fr: 'Portrait 4:5', en: 'Portrait 4:5' }, prompt: { fr: 'portrait (4:5)', en: 'portrait (4:5)' } },
  { value: '16:9', label: { fr: 'Paysage 16:9', en: 'Landscape 16:9' }, prompt: { fr: 'paysage (16:9)', en: 'landscape (16:9)' } },
  { value: '9:16', label: { fr: 'Vertical 9:16', en: 'Vertical 9:16' }, prompt: { fr: 'vertical (9:16)', en: 'vertical (9:16)' } }
]

export default {
  id: 'cr-04',
  domain: 'creatif',
  kinds: ['imaginer'],
  icon: 'image',
  version: '1.0.0',
  slug: { fr: 'prompt-image', en: 'image-prompt' },
  title: { fr: 'Créer un prompt d\'image', en: 'Create an image prompt' },
  summary: {
    fr: 'Pour Midjourney, ChatGPT, Gemini, Firefly… : trois prompts d\'image dans la syntaxe de l\'outil, prêts à coller.',
    en: 'For Midjourney, ChatGPT, Gemini, Firefly…: three image prompts in the tool\'s syntax, ready to paste.'
  },

  roles: ['directeur-artistique', 'designer-marque'],
  defaultRole: 'directeur-artistique',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE'],
  defaults: { MODE: 'CREATIF', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: null },

  fields: [
    F.choice('chips', 'USAGE_IMAGE', { fr: 'Usage', en: 'Use' }, USAGES),
    F.textarea('SUJET_IMAGE', { fr: 'Ce qu\'on doit voir', en: 'What should be shown' }, {
      required: true,
      promptLabel: { fr: 'Sujet', en: 'Subject' },
      placeholder: { fr: 'Ex. : une équipe qui prépare des colis dans un entrepôt lumineux, ambiance détendue', en: 'E.g. a team packing parcels in a bright warehouse, relaxed mood' }
    }),
    F.choice('chips', 'STYLE_IMAGE', { fr: 'Style', en: 'Style' }, STYLES),
    F.tags('AMBIANCE', { fr: 'Ambiance et couleurs', en: 'Mood and colours' }, {
      placeholder: { fr: 'Ex. : lumière du matin', en: 'E.g. morning light' }
    }),
    F.choice('chips', 'CADRAGE', { fr: 'Cadrage', en: 'Framing' }, CADRAGES, { required: false }),
    F.choice('chips', 'FORMAT_IMAGE', { fr: 'Format', en: 'Aspect ratio' }, FORMATS_IMAGE),
    F.text('TEXTE_IMAGE', { fr: 'Texte dans l\'image', en: 'Text in the image' }, {
      help: { fr: 'Facultatif. Peu d\'outils l\'écrivent correctement : Ideogram est le plus fiable.', en: 'Optional. Few tools render it correctly: Ideogram is the most reliable.' }
    }),
    F.tags('A_EVITER_IMAGE', { fr: 'À éviter', en: 'To avoid' }, {
      help: { fr: 'Ce qui ne doit pas apparaître.', en: 'What must not appear.' },
      placeholder: { fr: 'Ex. : logos', en: 'E.g. logos' }
    }),
    CREA.imageTool()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : traduire une intention en prompts d\'image précis (sujet, composition, lumière, style, couleurs), optimisés pour l\'outil choisi.',
      en: 'Your mission: turn an intention into precise image prompts (subject, composition, lighting, style, colours), optimised for the chosen tool.'
    },
    context: [
      {
        fr: 'Je veux créer {{USAGE_IMAGE}} avec {{OUTIL_IMAGE}}. Style : {{STYLE_IMAGE}} ; format {{FORMAT_IMAGE}}.',
        en: 'I want to create {{USAGE_IMAGE}} with {{OUTIL_IMAGE}}. Style: {{STYLE_IMAGE}}; {{FORMAT_IMAGE}} format.'
      }
    ],
    data: [
      { tag: { fr: 'image', en: 'image' }, items: ['SUJET_IMAGE', 'AMBIANCE', 'CADRAGE', 'TEXTE_IMAGE', 'A_EVITER_IMAGE'] }
    ],
    task: [
      {
        fr: '1. Précise mentalement la scène : sujet principal, arrière-plan, composition, lumière, palette. Ce qui n\'est pas indiqué reste sobre et cohérent avec l\'usage.',
        en: '1. Picture the scene: main subject, background, composition, lighting, palette. Anything not specified stays simple and consistent with the use.'
      },
      {
        fr: '2. Rédige 3 prompts dans la syntaxe de l\'outil : un fidèle à la demande, un plus créatif, un plus épuré.',
        en: '2. Write 3 prompts in the tool\'s syntax: one faithful to the request, one more creative, one more minimal.'
      },
      {
        fr: '3. Sous chaque prompt, donne sa traduction en français en une phrase, pour vérifier ce qu\'il décrit.',
        en: '3. Under each prompt, give a one-sentence plain-English summary, to check what it describes.'
      },
      {
        fr: '4. Intègre le texte à afficher exactement tel qu\'il est fourni, et préviens si l\'outil choisi le rend mal.',
        en: '4. Include the text to display exactly as provided, and warn if the chosen tool renders text poorly.',
        when: filled('TEXTE_IMAGE')
      },
      {
        fr: '5. Donne 3 conseils pour affiner le résultat après une première génération.',
        en: '5. Give 3 tips to refine the result after a first generation.'
      },
      {
        fr: '6. Si tu sais générer des images, génère ensuite l\'image du premier prompt.',
        en: '6. If you can generate images, then generate the image for the first prompt.',
        when: is('OUTIL_IMAGE', 'chatgpt', 'gemini')
      }
    ],
    mode: [
      {
        fr: '- Prompts fidèles à la demande, variations mesurées (audace {{AUDACE}}/5).',
        en: '- Prompts faithful to the request, measured variations (boldness {{AUDACE}}/5).',
        when: v => v.MODE === 'MIXTE'
      },
      {
        fr: '- Le prompt créatif peut surprendre (audace {{AUDACE}}/5 : 1 = sûr, 5 = disruptif) ; le fidèle respecte strictement la demande.',
        en: '- The creative prompt may surprise (boldness {{AUDACE}}/5: 1 = safe, 5 = disruptive); the faithful one follows the request strictly.',
        when: v => v.MODE === 'CREATIF'
      }
    ],
    format: [
      {
        fr: 'Pour chaque prompt : un intitulé (Fidèle, Créatif, Épuré), le prompt seul dans un bloc de code pour le copier facilement, puis sa traduction. Termine par les conseils.',
        en: 'For each prompt: a label (Faithful, Creative, Minimal), the prompt alone in a code block for easy copying, then its summary. End with the tips.',
        when: formatIs('TEXTE')
      }
    ],
    constraints: [
      ...imageToolRules,
      { fr: '- Les éléments à éviter vont dans le paramètre ou le prompt négatif prévu par l\'outil, sinon en toutes lettres.', en: '- Items to avoid go in the tool\'s exclusion parameter or negative prompt, otherwise written out.', when: filled('A_EVITER_IMAGE') },
      ipRule
    ],
    quality: [
      { fr: '- [ ] Chaque prompt respecte la syntaxe de l\'outil choisi et le format demandé.', en: '- [ ] Every prompt follows the chosen tool\'s syntax and the requested aspect ratio.' },
      { fr: '- [ ] Les 3 prompts sont réellement différents.', en: '- [ ] The 3 prompts are genuinely different.' }
    ]
  }
}

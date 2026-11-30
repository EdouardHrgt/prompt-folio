/**
 * Champs et règles partagés du domaine Créatif (niveau 2 de la bibliothèque de champs).
 * Les outils de génération d'images servent à la fois au prompt d'image (CR-04) et au logo (CR-05).
 */
import { F } from '../fields.js'
import { is } from '../helpers.js'

export const IMAGE_TOOLS = [
  { value: 'inconnu', label: { fr: 'Je ne sais pas', en: 'Not sure' }, prompt: { fr: 'un générateur d\'images non précisé (prompts universels, en langage naturel)', en: 'an unspecified image generator (universal, natural-language prompts)' } },
  { value: 'midjourney', label: { fr: 'Midjourney', en: 'Midjourney' }, prompt: { fr: 'Midjourney', en: 'Midjourney' } },
  { value: 'chatgpt', label: { fr: 'ChatGPT / DALL·E', en: 'ChatGPT / DALL·E' }, prompt: { fr: 'ChatGPT (génération d\'images)', en: 'ChatGPT (image generation)' } },
  { value: 'gemini', label: { fr: 'Gemini', en: 'Gemini' }, prompt: { fr: 'Gemini (génération d\'images)', en: 'Gemini (image generation)' } },
  { value: 'firefly', label: { fr: 'Adobe Firefly', en: 'Adobe Firefly' }, prompt: { fr: 'Adobe Firefly', en: 'Adobe Firefly' } },
  { value: 'ideogram', label: { fr: 'Ideogram', en: 'Ideogram' }, prompt: { fr: 'Ideogram', en: 'Ideogram' } },
  { value: 'stable-diffusion', label: { fr: 'Stable Diffusion', en: 'Stable Diffusion' }, prompt: { fr: 'Stable Diffusion', en: 'Stable Diffusion' } }
]

export const CREA = {
  imageTool: (o = {}) => F.choice('chips', 'OUTIL_IMAGE', { fr: 'Outil de génération d\'images', en: 'Image generation tool' }, IMAGE_TOOLS, {
    promptLabel: { fr: 'Outil visé', en: 'Target tool' },
    help: { fr: 'Adapte la syntaxe des prompts à l\'outil.', en: 'Adapts the prompt syntax to the tool.' },
    ...o
  })
}

/** Consignes de syntaxe selon l'outil d'images (une seule s'affiche). */
export const imageToolRules = [
  {
    fr: '- Midjourney : description en anglais, éléments importants d\'abord, puis les paramètres en fin de ligne (--ar pour le format, --no pour les éléments à exclure, --style raw pour un rendu plus photographique).',
    en: '- Midjourney: description in English, key elements first, then parameters at the end of the line (--ar for aspect ratio, --no for excluded elements, --style raw for a more photographic look).',
    when: is('OUTIL_IMAGE', 'midjourney')
  },
  {
    fr: '- ChatGPT et Gemini : phrases naturelles et précises, en anglais ou en français ; le format et les exclusions s\'écrivent en toutes lettres.',
    en: '- ChatGPT and Gemini: natural, precise sentences; aspect ratio and exclusions are written out in words.',
    when: is('OUTIL_IMAGE', 'chatgpt', 'gemini')
  },
  {
    fr: '- Adobe Firefly : description en anglais, courte et concrète ; le style et le format se règlent aussi dans l\'interface, à indiquer à part.',
    en: '- Adobe Firefly: short, concrete English description; style and aspect ratio are also set in the interface, to be noted separately.',
    when: is('OUTIL_IMAGE', 'firefly')
  },
  {
    fr: '- Ideogram : description en anglais ; le texte à afficher s\'écrit entre guillemets doubles, exactement comme il doit apparaître.',
    en: '- Ideogram: English description; any text to display goes in double quotes, exactly as it should appear.',
    when: is('OUTIL_IMAGE', 'ideogram')
  },
  {
    fr: '- Stable Diffusion : mots-clés en anglais séparés par des virgules, du plus important au moins important, puis un prompt négatif séparé.',
    en: '- Stable Diffusion: comma-separated English keywords, most to least important, then a separate negative prompt.',
    when: is('OUTIL_IMAGE', 'stable-diffusion')
  },
  {
    fr: '- Outil non précisé : description en anglais, en phrases naturelles, compréhensible par n\'importe quel générateur ; format et exclusions en toutes lettres.',
    en: '- Unspecified tool: English description in natural sentences that any generator understands; aspect ratio and exclusions written out.',
    when: is('OUTIL_IMAGE', 'inconnu')
  }
]

/** Règle de propriété intellectuelle commune aux images et aux logos. */
export const ipRule = {
  fr: '- N\'imite ni une marque existante, ni un personnage protégé, ni le style d\'un artiste vivant cité par son nom, ni une personne réelle reconnaissable.',
  en: '- Do not imitate an existing brand, a protected character, the style of a living artist named, or a recognisable real person.'
}

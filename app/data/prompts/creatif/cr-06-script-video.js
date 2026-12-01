/**
 * CR-06 — Script vidéo : Short, YouTube, présentation produit, tutoriel, témoignage.
 */
import { F } from '../fields.js'
import { ipRule } from './fields.js'
import { filled, formatIs, has, is, modeIs } from '../helpers.js'

const FORMATS_VIDEO = [
  { value: 'short', label: { fr: 'Short / Reel / TikTok', en: 'Short / Reel / TikTok' }, prompt: { fr: 'une vidéo verticale courte (Short, Reel, TikTok) de moins de 60 secondes', en: 'a short vertical video (Short, Reel, TikTok) under 60 seconds' } },
  { value: 'youtube', label: { fr: 'YouTube (3 à 10 min)', en: 'YouTube (3 to 10 min)' }, prompt: { fr: 'une vidéo YouTube de 3 à 10 minutes', en: 'a 3-to-10-minute YouTube video' } },
  { value: 'produit', label: { fr: 'Présentation produit', en: 'Product video' }, prompt: { fr: 'une vidéo de présentation produit', en: 'a product presentation video' } },
  { value: 'tutoriel', label: { fr: 'Tutoriel', en: 'Tutorial' }, prompt: { fr: 'un tutoriel vidéo', en: 'a video tutorial' } },
  { value: 'temoignage', label: { fr: 'Témoignage', en: 'Testimonial' }, prompt: { fr: 'une vidéo témoignage', en: 'a testimonial video' } }
]

const MOYENS = [
  ['face-camera', 'Face caméra', 'To camera'],
  ['voix-off', 'Voix off', 'Voice-over'],
  ['ecran', 'Écran enregistré', 'Screen recording'],
  ['illustrations', 'Images d\'illustration', 'B-roll footage'],
  ['sous-titres', 'Texte à l\'écran seulement', 'On-screen text only']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const short = is('FORMAT_VIDEO', 'short')

export default {
  id: 'cr-06',
  domain: 'creatif',
  kinds: ['rediger', 'imaginer'],
  icon: 'clapperboard',
  version: '1.0.0',
  slug: { fr: 'script-video', en: 'video-script' },
  title: { fr: 'Écrire un script vidéo', en: 'Write a video script' },
  summary: {
    fr: 'Short, YouTube, produit ou tutoriel : 3 accroches, le script plan par plan (image, son, texte à l\'écran), le titre et la miniature.',
    en: 'Short, YouTube, product or tutorial: 3 hooks, the shot-by-shot script (picture, sound, on-screen text), the title and thumbnail.'
  },

  roles: ['scenariste-video', 'concepteur'],
  defaultRole: 'scenariste-video',
  modes: ['FACTUEL', 'MIXTE', 'CREATIF'],
  formats: ['TABLEAU', 'TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: true, public: false, longueur: false, tons: ['enthousiaste', 'pedagogique', 'chaleureux', 'direct', 'inspirant'] },

  fields: [
    F.choice('chips', 'FORMAT_VIDEO', { fr: 'Format', en: 'Format' }, FORMATS_VIDEO),
    F.textarea('SUJET_VIDEO', { fr: 'Sujet et message clé', en: 'Topic and key message' }, {
      required: true,
      placeholder: { fr: 'Ex. : 3 erreurs à éviter quand on choisit un vélo électrique ; message : bien essayer avant d\'acheter', en: 'E.g. 3 mistakes to avoid when choosing an e-bike; message: try before you buy' }
    }),
    F.text('PUBLIC_VIDEO', { fr: 'Public', en: 'Audience' }, { placeholder: { fr: 'Ex. : citadins de 30 à 50 ans', en: 'E.g. city dwellers aged 30 to 50' } }),
    F.text('DUREE_VIDEO', { fr: 'Durée visée', en: 'Target length' }, { placeholder: { fr: 'Ex. : 45 secondes', en: 'E.g. 45 seconds' } }),
    F.multichoice('MOYENS_VIDEO', { fr: 'Ce que vous avez', en: 'What you have' }, MOYENS),
    F.text('CTA_VIDEO', { fr: 'Appel à l\'action', en: 'Call to action' }, { placeholder: { fr: 'Ex. : réserver un essai en magasin', en: 'E.g. book a test ride in store' } })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire un script qui retient l\'attention dès la première seconde, faisable avec mes moyens, et qui mène au message clé.',
      en: 'Your mission: write a script that holds attention from the first second, feasible with my means, and that leads to the key message.'
    },
    context: [{ fr: 'Je prépare {{FORMAT_VIDEO}}.', en: 'I am preparing {{FORMAT_VIDEO}}.' }],
    data: [{ tag: { fr: 'video', en: 'video' }, items: ['SUJET_VIDEO', 'PUBLIC_VIDEO', 'DUREE_VIDEO', 'MOYENS_VIDEO', 'CTA_VIDEO'] }],
    task: [
      { fr: '1. Propose 3 accroches différentes pour les 3 premières secondes (question, chiffre surprenant, situation).', en: '1. Suggest 3 different hooks for the first 3 seconds (question, surprising figure, situation).' },
      { fr: '2. Écris le script complet avec la meilleure accroche : pour chaque plan, le temps, ce qu\'on voit, ce qu\'on entend, le texte à l\'écran.', en: '2. Write the full script with the best hook: for each shot, the timing, what we see, what we hear, the on-screen text.' },
      { fr: '3. Indique le rythme : changement de plan toutes les 2 à 4 secondes, texte à l\'écran lisible sans le son.', en: '3. State the pacing: a cut every 2 to 4 seconds, on-screen text readable without sound.', when: short },
      { fr: '3. Ajoute des relances d\'attention toutes les 30 à 60 secondes et des chapitres.', en: '3. Add attention re-hooks every 30 to 60 seconds and chapters.', when: is('FORMAT_VIDEO', 'youtube', 'tutoriel') },
      { fr: '4. Termine par l\'appel à l\'action : {{CTA_VIDEO}}.', en: '4. End with the call to action: {{CTA_VIDEO}}.', when: filled('CTA_VIDEO') },
      { fr: '5. Propose un titre, une description courte et une idée de miniature.', en: '5. Suggest a title, a short description and a thumbnail idea.' }
    ],
    mode: [
      { fr: '- Uniquement les informations fournies ; aucun fait ajouté.', en: '- Only the information provided; no added facts.', when: modeIs('FACTUEL') },
      { fr: '- Les faits viennent des informations fournies ; la mise en scène est libre.', en: '- Facts come from the information provided; staging is free.', when: modeIs('MIXTE') },
      { fr: '- Ose une mise en scène originale ; les faits restent ceux fournis.', en: '- Dare an original staging; facts remain those provided.', when: modeIs('CREATIF') }
    ],
    format: [
      { fr: 'Les accroches en liste ; le script en tableau | Temps | Image | Son / voix | Texte à l\'écran | ; le reste en liste courte.', en: 'Hooks as a list; the script as a table | Time | Picture | Sound / voice | On-screen text |; the rest as a short list.', when: formatIs('TABLEAU') },
      { fr: 'Le script rédigé plan par plan, avec les indications entre crochets.', en: 'The script written shot by shot, with directions in brackets.', when: formatIs('TEXTE') }
    ],
    constraints: [
      { fr: '- Le texte parlé respecte la durée visée, à environ 150 mots par minute ; indique le nombre de mots.', en: '- The spoken text fits the target length, at about 150 words per minute; state the word count.', when: filled('DUREE_VIDEO') },
      { fr: '- Uniquement des plans réalisables avec mes moyens : {{MOYENS_VIDEO}}.', en: '- Only shots achievable with my means: {{MOYENS_VIDEO}}.', when: filled('MOYENS_VIDEO') },
      { fr: '- Pas de visage à l\'écran : tout passe par la voix off, l\'écran ou les images.', en: '- No face on screen: everything goes through voice-over, screen or footage.', when: v => filled('MOYENS_VIDEO')(v) && !has('MOYENS_VIDEO', 'face-camera')(v) },
      { fr: '- Ne propose aucune musique, image ou extrait protégé comme à utiliser tel quel ; décris l\'ambiance recherchée.', en: '- Do not suggest any copyrighted music, image or clip to use as is; describe the desired mood.' },
      ipRule
    ],
    quality: [
      { fr: '- [ ] Le message clé est dit ou montré avant la fin.', en: '- [ ] The key message is said or shown before the end.' },
      { fr: '- [ ] La durée du texte parlé correspond à la durée visée.', en: '- [ ] The spoken text matches the target length.', when: filled('DUREE_VIDEO') }
    ]
  }
}

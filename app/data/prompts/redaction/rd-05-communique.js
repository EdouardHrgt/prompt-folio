/**
 * RD-05 — Communiqué interne ou de presse.
 * Le type adapte les champs (impacts pour les équipes ; contact presse et « À propos ») et la construction.
 */
import { F } from '../fields.js'
import { filled, is, missing, modeIs } from '../helpers.js'

const TYPES = [
  { value: 'interne', label: { fr: 'Communiqué interne', en: 'Internal announcement' }, prompt: { fr: 'communiqué interne', en: 'an internal announcement' } },
  { value: 'presse', label: { fr: 'Communiqué de presse', en: 'Press release' }, prompt: { fr: 'communiqué de presse', en: 'a press release' } }
]

const NATURES = [
  { value: 'positive', label: { fr: 'Bonne nouvelle', en: 'Good news' }, prompt: { fr: 'une bonne nouvelle', en: 'good news' } },
  { value: 'information', label: { fr: 'Information', en: 'Information' }, prompt: { fr: 'une information', en: 'an announcement' } },
  { value: 'sensible', label: { fr: 'Sujet sensible', en: 'Sensitive topic' }, hint: { fr: 'Réorganisation, incident, départ…', en: 'Reorganisation, incident, departure…' }, prompt: { fr: 'un sujet sensible', en: 'a sensitive topic' } }
]

const interne = is('TYPE_COMM', 'interne')
const presse = is('TYPE_COMM', 'presse')

export default {
  id: 'rd-05',
  domain: 'redaction',
  kinds: ['rediger'],
  icon: 'newspaper',
  version: '1.0.0',
  slug: { fr: 'communique', en: 'announcement' },
  title: { fr: 'Rédiger un communiqué', en: 'Write an announcement' },
  summary: {
    fr: 'Interne ou de presse : l\'information d\'abord, ce qu\'elle change, une citation à valider, sans langue de bois.',
    en: 'Internal or press: the news first, what it changes, a quote to approve, no corporate waffle.'
  },

  roles: ['charge-communication', 'relations-presse', 'manager'],
  defaultRole: 'charge-communication',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['formel', 'neutre', 'chaleureux'] },

  fields: [
    F.choice('segmented', 'TYPE_COMM', { fr: 'Type', en: 'Type' }, TYPES),
    F.choice('chips', 'NATURE', { fr: 'Nature de l\'information', en: 'Nature of the news' }, NATURES, { default: 'information' }),
    F.text('ORGANISATION', { fr: 'Votre organisation', en: 'Your organisation' }, {
      promptLabel: { fr: 'Organisation', en: 'Organisation' },
      required: true,
      placeholder: { fr: 'Ex. : Atelier Lumen, 45 salariés, Lyon', en: 'E.g. Lumen Studio, 45 staff, Lyon' }
    }),
    F.textarea('ANNONCE', { fr: 'Ce que vous annoncez', en: 'What you are announcing' }, {
      promptLabel: { fr: 'Annonce', en: 'Announcement' },
      required: true,
      help: { fr: 'Les faits : quoi, qui, quand, où, pourquoi, et les chiffres clés.', en: 'The facts: what, who, when, where, why, and the key figures.' }
    }),
    F.textarea('IMPACTS', { fr: 'Ce que ça change pour les équipes', en: 'What it changes for staff' }, {
      promptLabel: { fr: 'Impacts pour les équipes', en: 'Impact on staff' },
      showIf: interne,
      placeholder: { fr: 'Ex. : nouveaux horaires à partir du 1er avril, badge à renouveler', en: 'E.g. new hours from 1 April, badge to renew' }
    }),
    F.text('PORTE_PAROLE', { fr: 'Qui s\'exprime', en: 'Who is quoted' }, {
      promptLabel: { fr: 'Porte-parole', en: 'Spokesperson' },
      placeholder: { fr: 'Ex. : Claire Dubois, directrice générale', en: 'E.g. Claire Dubois, CEO' }
    }),
    F.textarea('IDEE_CITATION', { fr: 'Ce qu\'il ou elle veut dire', en: 'What they want to say' }, {
      showIf: filled('PORTE_PAROLE'),
      promptLabel: { fr: 'Idée de la citation', en: 'Idea for the quote' },
      help: { fr: 'L\'idée en vos mots : l\'IA rédige la citation, à faire valider.', en: 'The idea in your own words: the AI drafts the quote, to be approved.' }
    }),
    F.text('CONTACT_PRESSE', { fr: 'Contact presse', en: 'Press contact' }, {
      showIf: presse,
      placeholder: { fr: 'Ex. : Paul Leroy, 06 00 00 00 00, presse@lumen.fr', en: 'E.g. Paul Leroy, +33 6 00 00 00 00, press@lumen.fr' }
    }),
    F.textarea('A_PROPOS', { fr: 'À propos de votre organisation', en: 'About your organisation' }, {
      promptLabel: { fr: 'À propos', en: 'About' },
      showIf: presse,
      help: { fr: 'Le paragraphe de présentation standard, s\'il existe déjà.', en: 'Your standard boilerplate paragraph, if you already have one.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : annoncer une information de façon claire, exacte et maîtrisée, pour qu\'elle soit comprise du premier coup et reprise sans déformation.',
      en: 'Your mission: announce news clearly, accurately and in a controlled way, so it is understood first time and repeated without distortion.'
    },
    context: [
      {
        fr: 'Je dois rédiger un {{TYPE_COMM}} pour annoncer ce qui est décrit dans <annonce>. Il s\'agit d\'{{NATURE}}.',
        en: 'I need to write {{TYPE_COMM}} announcing what is described in <announcement>. It is {{NATURE}}.'
      }
    ],
    data: [
      { tag: { fr: 'annonce', en: 'announcement' }, items: ['ORGANISATION', 'ANNONCE', 'IMPACTS', 'PORTE_PAROLE', 'IDEE_CITATION', 'CONTACT_PRESSE', 'A_PROPOS'] }
    ],
    task: [
      {
        fr: '1. Dégage l\'information principale et vérifie que les données répondent à « qui, quoi, quand, où, pourquoi ». Pour chaque réponse manquante, écris [À COMPLÉTER : …].',
        en: '1. Pin down the main news and check that the data answers "who, what, when, where, why". For each missing answer, write [TO COMPLETE: …].'
      },
      // Presse
      { fr: '2. Propose 3 titres informatifs (pas publicitaires) et un sous-titre.', en: '2. Suggest 3 informative (not promotional) headlines and a subheading.', when: presse },
      { fr: '3. Rédige le chapeau : l\'essentiel en 2 ou 3 phrases, compréhensible seul.', en: '3. Write the lead: the essentials in 2 or 3 sentences, understandable on its own.', when: presse },
      { fr: '4. Développe du plus important au plus secondaire (pyramide inversée).', en: '4. Develop from most to least important (inverted pyramid).', when: presse },
      // Interne
      { fr: '2. Propose un titre clair et une phrase d\'accroche.', en: '2. Suggest a clear title and an opening line.', when: interne },
      {
        fr: '3. Commence par l\'information et ce qu\'elle change concrètement pour les équipes, avant le contexte.',
        en: '3. Start with the news and what it concretely changes for staff, before the background.',
        when: interne
      },
      { fr: '4. Réponds aux 3 questions que les salariés se poseront en premier.', en: '4. Answer the 3 questions staff will ask first.', when: interne },
      // Citation
      {
        fr: '5. Rédige une citation du porte-parole à partir de l\'idée fournie, marquée [CITATION À VALIDER].',
        en: '5. Draft a quote from the spokesperson based on the idea provided, marked [QUOTE TO APPROVE].',
        when: filled('PORTE_PAROLE')
      },
      {
        fr: '5. Indique où placer une citation de la direction, marquée [CITATION À OBTENIR], sans l\'écrire.',
        en: '5. Show where a quote from management should go, marked [QUOTE TO OBTAIN], without writing it.',
        when: missing('PORTE_PAROLE')
      },
      // Fin
      {
        fr: '6. Termine par le paragraphe « À propos » et le contact presse ; écris [À COMPLÉTER] s\'ils manquent.',
        en: '6. End with the "About" paragraph and the press contact; write [TO COMPLETE] if they are missing.',
        when: presse
      },
      {
        fr: '6. Termine par les prochaines étapes et la personne à qui poser ses questions.',
        en: '6. End with the next steps and who to ask questions.',
        when: interne
      }
    ],
    mode: [
      {
        fr: '- N\'utilise que les faits fournis : aucun chiffre, nom, date ni engagement ajouté.',
        en: '- Only use the facts provided: no added figure, name, date or commitment.',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Faits strictement issus des données, formulations libres. Aucun chiffre, nom, date ni engagement ajouté.',
        en: '- Facts strictly from the data, free wording. No added figure, name, date or commitment.',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Le communiqué prêt à diffuser, puis la liste des éléments [À COMPLÉTER] et [CITATION À VALIDER].', en: 'The announcement ready to send, then the list of [TO COMPLETE] and [QUOTE TO APPROVE] items.' }
    ],
    constraints: [
      { fr: '- Ton informatif, pas publicitaire : pas de superlatifs (« révolutionnaire », « leader ») sans preuve.', en: '- Informative, not promotional tone: no superlatives ("revolutionary", "leader") without proof.', when: presse },
      { fr: '- 400 mots au maximum, hors « À propos ».', en: '- 400 words at most, excluding "About".', when: presse },
      { fr: '- 300 mots au maximum, sans langue de bois.', en: '- 300 words at most, no corporate waffle.', when: interne },
      {
        fr: '- Sujet sensible : annonce les faits sans les enrober ni les minimiser, reconnais l\'impact sur les personnes concernées, évite le jargon et toute formule qui pourrait sembler cynique.',
        en: '- Sensitive topic: state the facts without dressing them up or downplaying them, acknowledge the impact on the people affected, avoid jargon and anything that could sound cynical.',
        when: is('NATURE', 'sensible')
      }
    ],
    quality: [
      { fr: '- [ ] L\'information principale est dans la première phrase.', en: '- [ ] The main news is in the first sentence.' },
      { fr: '- [ ] Aucun fait n\'a été ajouté aux données.', en: '- [ ] No fact has been added to the data.' },
      { fr: '- [ ] Toute citation est marquée à valider.', en: '- [ ] Every quote is marked for approval.', when: filled('PORTE_PAROLE') }
    ]
  }
}

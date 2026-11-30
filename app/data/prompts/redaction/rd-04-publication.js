/**
 * RD-04 — Post pour les réseaux sociaux, article de blog ou newsletter.
 * Le réseau choisi fixe la longueur, l'accroche et les hashtags du post.
 * Le type de publication fixe la longueur et les éléments à produire (accroches, titres, objet d'email…).
 */
import { F } from '../fields.js'
import { filled, is, isNot, modeIs } from '../helpers.js'

const TYPES = [
  { value: 'post', label: { fr: 'Post réseaux sociaux', en: 'Social media post' }, prompt: { fr: 'un post {{RESEAU}}', en: 'a {{RESEAU}} post' } },
  { value: 'article', label: { fr: 'Article de blog', en: 'Blog article' }, prompt: { fr: 'un article de blog', en: 'a blog article' } },
  { value: 'newsletter', label: { fr: 'Newsletter', en: 'Newsletter' }, prompt: { fr: 'une newsletter', en: 'a newsletter' } }
]

const ANGLES = [
  { value: 'experience', label: { fr: 'Retour d\'expérience', en: 'Lessons learned' }, prompt: { fr: 'retour d\'expérience', en: 'lessons learned' } },
  { value: 'conseils', label: { fr: 'Conseils pratiques', en: 'Practical tips' }, prompt: { fr: 'conseils pratiques', en: 'practical tips' } },
  { value: 'opinion', label: { fr: 'Prise de position', en: 'Opinion' }, prompt: { fr: 'prise de position argumentée', en: 'a reasoned opinion' } },
  { value: 'actualite', label: { fr: 'Annonce / actualité', en: 'News / announcement' }, prompt: { fr: 'annonce d\'une actualité', en: 'a news announcement' } },
  { value: 'explication', label: { fr: 'Explication', en: 'Explainer' }, prompt: { fr: 'explication d\'un sujet', en: 'explaining a topic' } }
]

const OBJECTIFS = [
  { value: 'expertise', label: { fr: 'Partager une expertise', en: 'Share expertise' }, prompt: { fr: 'partager une expertise', en: 'share expertise' } },
  { value: 'reactions', label: { fr: 'Faire réagir', en: 'Spark discussion' }, prompt: { fr: 'faire réagir et lancer la discussion', en: 'spark reactions and discussion' } },
  { value: 'clients', label: { fr: 'Attirer des clients', en: 'Attract clients' }, prompt: { fr: 'attirer des clients', en: 'attract clients' } },
  { value: 'recrutement', label: { fr: 'Recruter', en: 'Recruit' }, prompt: { fr: 'donner envie de nous rejoindre', en: 'make people want to join us' } }
]

// Réseaux sociaux : chacun a sa longueur, sa façon de couper le texte et son usage des hashtags.
const RESEAUX = [
  {
    value: 'linkedin',
    label: { fr: 'LinkedIn', en: 'LinkedIn' },
    write: {
      fr: '2. Rédige le post, 1 300 caractères au maximum : phrases courtes, un paragraphe par idée, lignes aérées, au moins un exemple concret tiré de la matière fournie.',
      en: '2. Write the post, 1,300 characters at most: short sentences, one paragraph per idea, plenty of white space, at least one concrete example from the material provided.'
    },
    tags: { fr: '4. Propose 3 à 5 hashtags pertinents.', en: '4. Suggest 3 to 5 relevant hashtags.' },
    max: { fr: '1 300 caractères', en: '1,300 characters' }
  },
  {
    value: 'instagram',
    label: { fr: 'Instagram', en: 'Instagram' },
    write: {
      fr: '2. Rédige la légende, 2 200 caractères au maximum (idéalement moins de 1 000) : phrases courtes, lignes aérées, au moins un exemple concret tiré de la matière fournie. Les liens ne sont pas cliquables dans une légende : renvoie au « lien en bio » si besoin. Propose aussi une idée de visuel ou de carrousel.',
      en: '2. Write the caption, 2,200 characters at most (ideally under 1,000): short sentences, white space, at least one concrete example from the material provided. Links are not clickable in captions: point to the "link in bio" if needed. Also suggest a visual or carousel idea.'
    },
    tags: { fr: '4. Propose 5 à 10 hashtags pertinents, à placer en fin de légende.', en: '4. Suggest 5 to 10 relevant hashtags, placed at the end of the caption.' },
    max: { fr: '2 200 caractères', en: '2,200 characters' }
  },
  {
    value: 'facebook',
    label: { fr: 'Facebook', en: 'Facebook' },
    write: {
      fr: '2. Rédige le post, court (80 mots environ), sur un ton conversationnel, avec au moins un exemple concret tiré de la matière fournie. Un lien peut figurer dans le texte.',
      en: '2. Write the post, short (about 80 words), in a conversational tone, with at least one concrete example from the material provided. A link can go in the text.'
    },
    tags: { fr: '4. Ajoute au plus 2 hashtags, seulement s\'ils sont utiles.', en: '4. Add at most 2 hashtags, only if useful.' },
    max: { fr: '80 mots environ', en: 'about 80 words' }
  },
  {
    value: 'x',
    label: { fr: 'X (Twitter)', en: 'X (Twitter)' },
    write: {
      fr: '2. Rédige un post de 280 caractères au maximum. Si le sujet demande davantage, propose en plus un fil de 3 à 6 posts numérotés, de 280 caractères au maximum chacun.',
      en: '2. Write a post of 280 characters at most. If the topic needs more, also suggest a thread of 3 to 6 numbered posts, each 280 characters at most.'
    },
    tags: { fr: '4. Ajoute 1 ou 2 hashtags au plus, inclus dans la limite de caractères.', en: '4. Add 1 or 2 hashtags at most, counted in the character limit.' },
    max: { fr: '280 caractères par post', en: '280 characters per post' }
  },
  {
    value: 'threads',
    label: { fr: 'Threads', en: 'Threads' },
    write: {
      fr: '2. Rédige le post, 500 caractères au maximum, sur un ton conversationnel. Si le sujet demande davantage, propose un fil de 3 à 5 posts.',
      en: '2. Write the post, 500 characters at most, in a conversational tone. If the topic needs more, suggest a thread of 3 to 5 posts.'
    },
    tags: { fr: '4. Propose un seul sujet (tag) pertinent.', en: '4. Suggest a single relevant topic tag.' },
    max: { fr: '500 caractères par post', en: '500 characters per post' }
  }
].map(r => ({ ...r, prompt: { fr: r.label.fr, en: r.label.en } }))

const post = is('TYPE_PUBLI', 'post')
const onNetwork = value => v => post(v) && v.RESEAU === value
const article = is('TYPE_PUBLI', 'article')
const newsletter = is('TYPE_PUBLI', 'newsletter')

export default {
  id: 'rd-04',
  domain: 'redaction',
  kinds: ['rediger'],
  icon: 'share-2',
  version: '1.0.0',
  slug: { fr: 'post-ou-article', en: 'post-or-article' },
  title: { fr: 'Écrire un post ou un article', en: 'Write a post or an article' },
  summary: {
    fr: 'Post pour les réseaux sociaux, article de blog ou newsletter : une accroche qui retient, une idée forte, vos exemples, sans rien inventer.',
    en: 'Social media post, blog article or newsletter: a hook that holds attention, one strong idea, your examples, nothing invented.'
  },

  roles: ['redacteur-web', 'charge-communication', 'manager'],
  defaultRole: 'redacteur-web',
  modes: ['FACTUEL', 'MIXTE', 'CREATIF'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 2 },
  response: { audace: true, public: true, longueur: false, tons: ['inspirant', 'direct', 'pedagogique', 'chaleureux'] },

  fields: [
    F.choice('chips', 'TYPE_PUBLI', { fr: 'Type de publication', en: 'Type of publication' }, TYPES),
    F.choice('chips', 'RESEAU', { fr: 'Réseau social', en: 'Social network' }, RESEAUX, { showIf: post }),
    F.textarea('SUJET', { fr: 'Le sujet ou l\'idée', en: 'The topic or idea' }, {
      promptLabel: { fr: 'Sujet', en: 'Topic' },
      required: true,
      placeholder: { fr: 'Ex. : ce que 3 ans de télétravail ont changé dans nos réunions', en: 'E.g. what 3 years of remote work changed in our meetings' }
    }),
    F.choice('chips', 'ANGLE', { fr: 'Angle', en: 'Angle' }, ANGLES),
    F.choice('chips', 'OBJECTIF_PUB', { fr: 'Objectif', en: 'Goal' }, OBJECTIFS),
    F.text('MESSAGE_CLE', { fr: 'Le message à retenir', en: 'The key takeaway' }, {
      promptLabel: { fr: 'Message à retenir', en: 'Key takeaway' },
      placeholder: { fr: 'Ex. : une réunion sans ordre du jour ne devrait pas avoir lieu', en: 'E.g. a meeting without an agenda should not happen' }
    }),
    F.textarea('MATIERE_PUB', { fr: 'Matière à utiliser', en: 'Material to use' }, {
      promptLabel: { fr: 'Matière', en: 'Material' },
      help: {
        fr: 'Chiffres, anecdote vécue, exemple, citation… C\'est ce qui rend le texte crédible et personnel. L\'IA n\'en inventera pas.',
        en: 'Figures, a real anecdote, an example, a quote… This is what makes the text credible and personal. The AI will not invent any.'
      }
    }),
    F.text('APPEL_ACTION', { fr: 'Appel à l\'action', en: 'Call to action' }, {
      placeholder: { fr: 'Ex. : télécharger notre guide', en: 'E.g. download our guide' }
    }),
    F.tags('MOTS_CLES', { fr: 'Mots-clés à placer', en: 'Keywords to include' }, {
      showIf: isNot('TYPE_PUBLI', 'post'),
      help: { fr: 'Pour le référencement : les termes que vos lecteurs recherchent.', en: 'For search: the terms your readers look for.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire un texte qu\'on a envie de lire jusqu\'au bout, avec une voix humaine, une idée forte et des exemples concrets.',
      en: 'Your mission: write a text people want to read to the end, with a human voice, one strong idea and concrete examples.'
    },
    context: [
      {
        fr: 'Je veux publier {{TYPE_PUBLI}} sur le sujet décrit dans <sujet>. Angle : {{ANGLE}}. Objectif : {{OBJECTIF_PUB}}.',
        en: 'I want to publish {{TYPE_PUBLI}} on the topic described in <topic>. Angle: {{ANGLE}}. Goal: {{OBJECTIF_PUB}}.'
      }
    ],
    data: [
      { tag: { fr: 'sujet', en: 'topic' }, items: ['SUJET', 'MESSAGE_CLE', 'MATIERE_PUB', 'APPEL_ACTION', 'MOTS_CLES'] }
    ],
    task: [
      // Post
      {
        fr: '1. Propose 3 accroches différentes pour le début du post, la partie visible avant que le réseau coupe le texte : 15 mots au maximum chacune.',
        en: '1. Suggest 3 different hooks for the start of the post, the part visible before the network cuts the text: 15 words at most each.',
        when: post
      },
      ...RESEAUX.map(r => ({ ...r.write, when: onNetwork(r.value) })),
      { fr: '3. Termine par une question ou un appel à l\'action qui invite à réagir.', en: '3. End with a question or call to action that invites a response.', when: post },
      ...RESEAUX.map(r => ({ ...r.tags, when: onNetwork(r.value) })),
      // Article
      {
        fr: '1. Propose 3 titres de 60 caractères au maximum et une méta-description de 155 caractères au maximum.',
        en: '1. Suggest 3 titles of 60 characters at most and a meta description of 155 characters at most.',
        when: article
      },
      {
        fr: '2. Rédige l\'article (800 à 1 200 mots) : une introduction qui pose le problème, des parties à intertitres explicites, une conclusion qui reprend le message à retenir.',
        en: '2. Write the article (800 to 1,200 words): an introduction that sets out the problem, sections with clear headings, a conclusion that restates the key takeaway.',
        when: article
      },
      // Newsletter
      {
        fr: '1. Propose 3 objets d\'email de 8 mots au maximum.',
        en: '1. Suggest 3 email subject lines of 8 words at most.',
        when: newsletter
      },
      {
        fr: '2. Rédige la newsletter (300 à 500 mots) : une introduction personnelle, le sujet développé, un appel à l\'action clair.',
        en: '2. Write the newsletter (300 to 500 words): a personal introduction, the topic developed, a clear call to action.',
        when: newsletter
      },
      {
        fr: '3. Place naturellement les mots-clés indiqués, sans les répéter à outrance.',
        en: '3. Work the given keywords in naturally, without overusing them.',
        when: v => !post(v) && filled('MOTS_CLES')(v)
      },
      { fr: '4. Termine par l\'appel à l\'action : {{APPEL_ACTION}}', en: '4. End with the call to action: {{APPEL_ACTION}}', when: v => !post(v) && filled('APPEL_ACTION')(v) }
    ],
    mode: [
      {
        fr: '- N\'utilise que la matière fournie et des connaissances établies. Là où un exemple concret manque, écris [EXEMPLE À AJOUTER : …].',
        en: '- Only use the material provided and established knowledge. Where a concrete example is missing, write [EXAMPLE TO ADD: …].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Faits, chiffres et anecdotes strictement issus de la matière fournie ; style libre (audace {{AUDACE}}/5). Si un exemple concret manque, écris [EXEMPLE À AJOUTER : …] au lieu d\'en inventer un.',
        en: '- Facts, figures and anecdotes strictly from the material provided; free style (boldness {{AUDACE}}/5). If a concrete example is missing, write [EXAMPLE TO ADD: …] instead of inventing one.',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Écriture plus incarnée et plus surprenante, avec une audace de {{AUDACE}}/5 (1 = sobre, 5 = très marquant), sans jamais inventer d\'anecdote, de chiffre ni de citation.',
        en: '- More personal, more surprising writing, with boldness {{AUDACE}}/5 (1 = understated, 5 = very striking), without ever inventing an anecdote, figure or quote.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: 'Les propositions (accroches, titres ou objets) d\'abord, puis le texte prêt à publier, sans commentaire à l\'intérieur.', en: 'The suggestions (hooks, titles or subject lines) first, then the text ready to publish, with no comments inside it.' }
    ],
    constraints: [
      {
        fr: '- Aucune anecdote, expérience vécue, chiffre ou citation inventé : un texte publié sous mon nom doit être vrai.',
        en: '- No invented anecdote, personal experience, figure or quote: a text published under my name must be true.'
      },
      {
        fr: '- Pas de formules creuses (« dans un monde en constante évolution », « plus que jamais ») ni de cascade d\'emojis.',
        en: '- No empty phrases ("in an ever-changing world", "now more than ever") and no strings of emojis.'
      }
    ],
    quality: [
      { fr: '- [ ] La première ligne donne envie de lire la suite.', en: '- [ ] The first line makes people want to read on.' },
      ...RESEAUX.map(r => ({ fr: `- [ ] Le post respecte la limite du réseau : ${r.max.fr}.`, en: `- [ ] The post respects the network's limit: ${r.max.en}.`, when: onNetwork(r.value) })),
      { fr: '- [ ] Aucun fait ni exemple n\'a été inventé.', en: '- [ ] No fact or example has been invented.' }
    ]
  }
}

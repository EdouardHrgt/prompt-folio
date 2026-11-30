/**
 * CR-03 — Écrire des slogans et des accroches.
 * L'usage fixe la nature de la formule ; les registres (choix multiple) organisent les propositions.
 */
import { F } from '../fields.js'
import { PROFILES } from '../vente/fields.js'
import { filled, formatIs, is, isNot, missing, modeIs } from '../helpers.js'

const USAGES = [
  { value: 'signature', label: { fr: 'Signature de marque', en: 'Brand tagline' }, prompt: { fr: 'une signature de marque (durable, accompagne le logo)', en: 'a brand tagline (lasting, sits with the logo)' } },
  { value: 'publicite', label: { fr: 'Accroche publicitaire', en: 'Ad headline' }, prompt: { fr: 'une accroche publicitaire', en: 'an ad headline' } },
  { value: 'campagne', label: { fr: 'Campagne', en: 'Campaign' }, prompt: { fr: 'le slogan d\'une campagne', en: 'a campaign slogan' } },
  { value: 'accueil', label: { fr: 'Titre de page d\'accueil', en: 'Homepage headline' }, prompt: { fr: 'le titre d\'une page d\'accueil de site', en: 'a website homepage headline' } },
  { value: 'email', label: { fr: 'Objet d\'email', en: 'Email subject' }, prompt: { fr: 'l\'objet d\'un email commercial', en: 'a marketing email subject line' } },
  { value: 'affiche', label: { fr: 'Affiche / bannière', en: 'Poster / banner' }, prompt: { fr: 'le texte d\'une affiche ou d\'une bannière', en: 'the text of a poster or banner' } }
]

const REGISTRES = [
  { value: 'emotion', label: { fr: 'Émotion', en: 'Emotion' }, prompt: { fr: 'émotion', en: 'emotion' } },
  { value: 'humour', label: { fr: 'Humour', en: 'Humour' }, prompt: { fr: 'humour', en: 'humour' } },
  { value: 'benefice', label: { fr: 'Bénéfice direct', en: 'Direct benefit' }, prompt: { fr: 'bénéfice direct', en: 'direct benefit' } },
  { value: 'question', label: { fr: 'Question', en: 'Question' }, prompt: { fr: 'question', en: 'question' } },
  { value: 'jeu-de-mots', label: { fr: 'Jeu de mots', en: 'Wordplay' }, prompt: { fr: 'jeu de mots', en: 'wordplay' } },
  { value: 'chiffre', label: { fr: 'Chiffre', en: 'Number' }, prompt: { fr: 'chiffre marquant', en: 'striking number' } }
]

const LONGUEURS = [
  { value: '6', label: { fr: '6 mots', en: '6 words' }, prompt: { fr: '6 mots au maximum', en: '6 words at most' } },
  { value: '3', label: { fr: '3 mots', en: '3 words' }, prompt: { fr: '3 mots au maximum', en: '3 words at most' } },
  { value: '10', label: { fr: '10 mots', en: '10 words' }, prompt: { fr: '10 mots au maximum', en: '10 words at most' } },
  { value: 'libre', label: { fr: 'Libre', en: 'Any' }, prompt: { fr: 'libre', en: 'any length' } }
]

export default {
  id: 'cr-03',
  domain: 'creatif',
  kinds: ['imaginer', 'rediger'],
  icon: 'quote',
  version: '1.0.0',
  slug: { fr: 'slogans-et-accroches', en: 'slogans-and-headlines' },
  title: { fr: 'Écrire des slogans et des accroches', en: 'Write slogans and headlines' },
  summary: {
    fr: 'Signature de marque, accroche, titre ou objet d\'email : une vingtaine de formules par registre et un top 3.',
    en: 'Tagline, headline, page title or email subject: about twenty lines by register and a top 3.'
  },

  roles: ['concepteur', 'strategiste-marque', 'naming'],
  defaultRole: 'concepteur',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['LISTE', 'TABLEAU'],
  defaults: { MODE: 'CREATIF', FORMAT: 'LISTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: ['inspirant', 'direct', 'chaleureux', 'premium'] },

  fields: [
    F.choice('chips', 'USAGE_SLOGAN', { fr: 'Pour quoi ?', en: 'What for?' }, USAGES),
    F.text('MARQUE_SLOGAN', { fr: 'Marque ou produit', en: 'Brand or product' }, {
      required: true,
      placeholder: { fr: 'Ex. : Planif\'RH', en: 'E.g. ShiftPro' }
    }),
    F.textarea('DESCRIPTION_SLOGAN', { fr: 'Ce qu\'il apporte', en: 'What it offers' }, {
      required: true,
      promptLabel: { fr: 'Description', en: 'Description' },
      placeholder: { fr: 'Ex. : plannings d\'équipe faits en 10 minutes au lieu d\'une journée', en: 'E.g. team schedules built in 10 minutes instead of a day' }
    }),
    F.combobox('CIBLE_SLOGAN', { fr: 'Public visé', en: 'Target audience' }, {
      help: { fr: 'Choisissez dans la liste ou décrivez-le.', en: 'Pick from the list or describe it.' },
      options: [
        ...PROFILES.map(p => ({ value: p.fr, label: p })),
        { value: 'Dirigeants de PME', label: { fr: 'Dirigeants de PME', en: 'SME owners' } },
        { value: 'Responsables RH', label: { fr: 'Responsables RH', en: 'HR managers' } }
      ]
    }),
    F.text('BENEFICE', { fr: 'Le bénéfice clé', en: 'The key benefit' }, {
      placeholder: { fr: 'Ex. : retrouver du temps pour son équipe', en: 'E.g. getting time back for your team' }
    }),
    F.multichoice('REGISTRES', { fr: 'Registres', en: 'Registers' }, REGISTRES, {
      help: { fr: 'Facultatif : sans choix, l\'IA les varie.', en: 'Optional: with none, the AI varies them.' }
    }),
    F.choice('chips', 'LONGUEUR_SLOGAN', { fr: 'Longueur maximale', en: 'Maximum length' }, LONGUEURS, { showIf: isNot('USAGE_SLOGAN', 'email') }),
    F.tags('A_EVITER_SLOGAN', { fr: 'À éviter', en: 'To avoid' }, {
      placeholder: { fr: 'Ex. : « solution »', en: 'E.g. "solution"' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : trouver la formule courte qui reste en tête et qui dit pourquoi choisir cette marque.',
      en: 'Your mission: find the short line that sticks and says why to choose this brand.'
    },
    context: [
      { fr: 'Je cherche {{USAGE_SLOGAN}} pour la marque ou le produit décrit dans <brief>.', en: 'I need {{USAGE_SLOGAN}} for the brand or product described in <brief>.' }
    ],
    data: [
      { tag: { fr: 'brief', en: 'brief' }, items: ['MARQUE_SLOGAN', 'DESCRIPTION_SLOGAN', 'CIBLE_SLOGAN', 'BENEFICE', 'A_EVITER_SLOGAN'] }
    ],
    task: [
      { fr: '1. Formule en une phrase la promesse à faire passer, à partir du brief.', en: '1. State in one sentence the promise to get across, based on the brief.' },
      {
        fr: '2. Propose 15 à 20 formules, groupées par registre : {{REGISTRES}}.',
        en: '2. Suggest 15 to 20 lines, grouped by register: {{REGISTRES}}.',
        when: filled('REGISTRES')
      },
      {
        fr: '2. Propose 15 à 20 formules, groupées par registre, en variant les registres (émotion, bénéfice direct, humour, question…).',
        en: '2. Suggest 15 to 20 lines, grouped by register, varying the registers (emotion, direct benefit, humour, question…).',
        when: missing('REGISTRES')
      },
      {
        fr: '3. Respecte cette longueur : {{LONGUEUR_SLOGAN}}.',
        en: '3. Keep to this length: {{LONGUEUR_SLOGAN}}.',
        when: v => isNot('USAGE_SLOGAN', 'email')(v) && v.LONGUEUR_SLOGAN !== 'libre'
      },
      {
        fr: '3. Chaque objet fait 50 caractères au maximum et donne envie d\'ouvrir sans tromper sur le contenu.',
        en: '3. Each subject line is 50 characters at most and makes people want to open it without misleading them.',
        when: is('USAGE_SLOGAN', 'email')
      },
      { fr: '4. Recommande ton top 3 en expliquant pourquoi chaque formule fonctionne pour ce public.', en: '4. Recommend your top 3, explaining why each line works for this audience.' },
      {
        fr: '5. Pour le top 3, propose une version courte et une version longue (avec une phrase d\'appui).',
        en: '5. For the top 3, give a short version and a long version (with a supporting sentence).'
      }
    ],
    mode: [
      {
        fr: '- Formules claires et crédibles, créativité mesurée (audace {{AUDACE}}/5). Aucun chiffre qui ne figure pas dans le brief.',
        en: '- Clear, credible lines, measured creativity (boldness {{AUDACE}}/5). No figure that is not in the brief.',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Explore largement avec une audace de {{AUDACE}}/5 (1 = sûr, 5 = disruptif) et évite les clichés publicitaires. Aucun chiffre ni promesse qui ne figure pas dans le brief.',
        en: '- Explore widely with boldness {{AUDACE}}/5 (1 = safe, 5 = disruptive) and avoid advertising clichés. No figure or promise that is not in the brief.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: 'Une liste par registre, une formule par ligne.', en: 'One list per register, one line each.', when: formatIs('LISTE') },
      { fr: '| Registre | Formule | Ce qu\'elle met en avant |', en: '| Register | Line | What it highlights |', when: formatIs('TABLEAU') },
      { fr: 'Puis le top 3 avec ses déclinaisons.', en: 'Then the top 3 with its variations.' }
    ],
    constraints: [
      { fr: '- Ne reprends pas un slogan existant d\'une autre marque, même légèrement modifié.', en: '- Do not reuse another brand\'s existing slogan, even slightly changed.' },
      { fr: '- Pas de promesse que la marque ne peut pas tenir (« le meilleur », « garanti ») sans preuve dans le brief.', en: '- No promise the brand cannot keep ("the best", "guaranteed") without proof in the brief.' },
      { fr: '- Aucun des éléments à éviter.', en: '- None of the items to avoid.', when: filled('A_EVITER_SLOGAN') }
    ],
    quality: [
      { fr: '- [ ] Chaque formule respecte la longueur demandée.', en: '- [ ] Every line meets the requested length.' },
      { fr: '- [ ] Les formules se distinguent vraiment les unes des autres.', en: '- [ ] The lines are genuinely different from each other.' }
    ]
  }
}

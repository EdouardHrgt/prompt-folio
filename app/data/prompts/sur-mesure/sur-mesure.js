/**
 * Prompt sur mesure : pour tout ce que les tâches du site ne couvrent pas.
 *
 * Deux démarches :
 *   - « Partir de zéro » : l'utilisateur décrit son besoin ; le prompt est assemblé à partir de blocs
 *     génériques (type de résultat, matière, étapes, critères de réussite, points à éviter).
 *   - « Améliorer un prompt existant » : l'IA restructure et complète un prompt collé, sans y répondre.
 *
 * Particularités gérées par le moteur :
 *   freeRole     → rôle en saisie libre, avec tous les rôles du site en suggestions
 *   hideCommon   → champs communs masqués en mode « améliorer » (format, longueur, ton…)
 *   adjust       → valeurs imposées en mode « améliorer » (format texte, pas de rôle choisi)
 *   each         → fragments répétés pour chaque étape, critère ou point à éviter
 */
import { F } from '../fields.js'
import { all, filled, formatIs, is, isNot, missing, modeIs } from '../helpers.js'
import { ROLE_IDS } from './roles.js'

const DEMARCHES = [
  {
    value: 'zero',
    label: { fr: 'Partir de zéro', en: 'Start from scratch' },
    hint: { fr: 'Décrivez votre besoin, on construit le prompt', en: 'Describe what you need, we build the prompt' }
  },
  {
    value: 'ameliorer',
    label: { fr: 'Améliorer un prompt existant', en: 'Improve an existing prompt' },
    hint: { fr: "Collez votre prompt : l'IA le restructure et le complète", en: 'Paste your prompt: the AI restructures and completes it' }
  }
]

// « Indifférent » (valeur vide) : aucune consigne propre à un type de travail.
const TYPES = [
  { value: '', label: { fr: 'Indifférent', en: 'Any' } },
  { value: 'rediger', label: { fr: 'Rédiger', en: 'Write' }, prompt: { fr: 'Il s\'agit d\'un travail de rédaction.', en: 'This is a writing task.' } },
  { value: 'analyser', label: { fr: 'Analyser', en: 'Analyse' }, prompt: { fr: 'Il s\'agit d\'un travail d\'analyse.', en: 'This is an analysis task.' } },
  { value: 'organiser', label: { fr: 'Organiser', en: 'Plan' }, prompt: { fr: 'Il s\'agit d\'un travail d\'organisation.', en: 'This is a planning task.' } },
  { value: 'imaginer', label: { fr: 'Imaginer', en: 'Imagine' }, prompt: { fr: 'Il s\'agit d\'un travail de création.', en: 'This is a creative task.' } },
  { value: 'convaincre', label: { fr: 'Convaincre', en: 'Persuade' }, prompt: { fr: 'Il s\'agit d\'un travail de persuasion.', en: 'This is a persuasion task.' } },
  { value: 'coder', label: { fr: 'Coder', en: 'Code' }, prompt: { fr: 'Il s\'agit d\'un travail de développement.', en: 'This is a coding task.' } }
]

const IAS = [
  { value: 'toutes', label: { fr: 'Toutes', en: 'Any' }, prompt: { fr: "n'importe quel assistant IA", en: 'any AI assistant' } },
  { value: 'chatgpt', label: { fr: 'ChatGPT', en: 'ChatGPT' } },
  { value: 'claude', label: { fr: 'Claude', en: 'Claude' } },
  { value: 'gemini', label: { fr: 'Gemini', en: 'Gemini' } },
  { value: 'lechat', label: { fr: 'Le Chat', en: 'Le Chat' } }
]

const zero = is('DEMARCHE', 'zero')
const ameliorer = is('DEMARCHE', 'ameliorer')
const type = (...values) => all(zero, is('TYPE_RESULTAT', ...values))
const knownRole = v => ROLE_IDS.includes(v.ROLE)

export default {
  id: 'sur-mesure',
  domain: 'sur-mesure',
  kinds: [],
  icon: 'sparkles',
  version: '1.0.0',
  slug: { fr: 'prompt-sur-mesure', en: 'custom-prompt' },
  title: { fr: 'Créer un prompt sur mesure', en: 'Create a custom prompt' },
  summary: {
    fr: "Votre tâche n'est pas dans la liste ? Décrivez votre besoin ou collez un prompt à améliorer : vous obtenez un prompt complet, avec les mêmes garde-fous que les autres.",
    en: 'Your task is not on the list? Describe what you need or paste a prompt to improve: you get a complete prompt, with the same safeguards as the others.'
  },
  contextLabel: { fr: 'Votre besoin', en: 'What you need' },
  // ?objectif=… (recherche sans résultat à l'accueil) préremplit ce champ.
  prefill: 'OBJECTIF_SM',

  freeRole: true,
  roles: [],
  defaultRole: '',
  modes: ['FACTUEL', 'MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE', 'TABLEAU', 'SLIDES', 'CSV', 'JSON'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: {
    audace: true,
    public: true,
    longueur: true,
    tons: ['neutre', 'formel', 'direct', 'pedagogique', 'persuasif', 'chaleureux', 'inspirant', 'enthousiaste']
  },

  // Améliorer un prompt : la forme de la réponse est fixe (le prompt amélioré, puis les changements).
  hideCommon: { ROLE: ameliorer, INFOS: ameliorer, FORMAT: ameliorer, PUBLIC: ameliorer, LONGUEUR: ameliorer, TON: ameliorer, EXEMPLE: ameliorer },
  adjust: v => (v.DEMARCHE === 'ameliorer' ? { ROLE: '', INFOS: 'standard', FORMAT: 'TEXTE', PUBLIC: '', LONGUEUR: '', TON: '', EXEMPLE: '' } : {}),

  fields: [
    F.choice('cards', 'DEMARCHE', { fr: 'Démarche', en: 'Approach' }, DEMARCHES),

    // ─── Partir de zéro ───
    F.textarea('OBJECTIF_SM', { fr: 'Ce que vous voulez obtenir', en: 'What you want to get' }, {
      required: zero,
      showIf: zero,
      promptLabel: { fr: 'Ce que je veux obtenir', en: 'What I want to get' },
      placeholder: {
        fr: 'Ex. : un plan d\'action pour réduire de 20 % les retours clients sur notre boutique en ligne',
        en: 'E.g. an action plan to cut customer returns on our online shop by 20%'
      }
    }),
    { ...F.choice('chips', 'TYPE_RESULTAT', { fr: 'Type de résultat', en: 'Type of result' }, TYPES), required: false, showIf: zero,
      help: { fr: 'Facultatif : ajoute les consignes propres à ce type de travail.', en: 'Optional: adds the guidelines specific to this kind of work.' } },

    // ─── Améliorer un prompt existant ───
    F.textarea('PROMPT_EXISTANT', { fr: 'Votre prompt actuel', en: 'Your current prompt' }, {
      required: ameliorer,
      showIf: ameliorer,
      placeholder: { fr: 'Collez ici le prompt à améliorer', en: 'Paste the prompt to improve here' }
    }),
    F.textarea('PROBLEMES_PROMPT', { fr: 'Ce qui ne va pas dans les réponses obtenues', en: 'What is wrong with the answers you get' }, {
      showIf: ameliorer,
      promptLabel: { fr: 'Problèmes constatés avec ce prompt', en: 'Problems seen with this prompt' },
      placeholder: { fr: 'Ex. : trop long, trop générique, invente des chiffres', en: 'E.g. too long, too generic, makes up figures' }
    }),
    { ...F.choice('chips', 'IA_CIBLE', { fr: 'IA utilisée', en: 'AI used' }, IAS), showIf: ameliorer },

    // ─── Commun ───
    F.textarea('CONTEXTE_SM', { fr: 'Contexte', en: 'Context' }, {
      promptLabel: { fr: 'Contexte', en: 'Context' },
      placeholder: { fr: 'Pour qui, pourquoi, dans quelle situation', en: 'For whom, why, in what situation' }
    }),
    F.repeater('MATIERE', { fr: 'Matière à fournir', en: 'Material to provide' }, [
      F.text('titre', { fr: 'Titre', en: 'Title' }, { placeholder: { fr: 'Ex. : Notes de réunion du 12/11', en: 'E.g. Meeting notes, 12 Nov' } }),
      F.textarea('contenu', { fr: 'Contenu', en: 'Content' }, { required: true })
    ], {
      showIf: zero,
      max: 10,
      addLabel: { fr: 'Ajouter un élément', en: 'Add an item' },
      help: { fr: 'Notes, chiffres, extraits, brouillon… Chaque élément est transmis tel quel à l\'IA.', en: 'Notes, figures, excerpts, a draft… Each item is passed to the AI as is.' }
    }),
    F.repeater('ETAPES', { fr: 'Étapes souhaitées', en: 'Steps you want' }, [
      F.text('texte', { fr: 'Étape', en: 'Step' }, { required: true, placeholder: { fr: 'Ex. : identifier les 3 causes principales', en: 'E.g. identify the 3 main causes' } })
    ], {
      showIf: zero,
      max: 10,
      addLabel: { fr: 'Ajouter une étape', en: 'Add a step' },
      help: { fr: 'Facultatif : sans étapes, l\'IA choisit elle-même sa démarche.', en: 'Optional: without steps, the AI chooses its own approach.' }
    }),
    F.tags('CRITERES', { fr: 'À quoi on reconnaît une bonne réponse', en: 'What a good answer looks like' }, {
      placeholder: { fr: 'Ex. : chiffré, actionnable dès lundi', en: 'E.g. costed, actionable by Monday' },
      help: { fr: "Deviennent la liste de vérifications que l'IA applique avant de répondre.", en: 'They become the checklist the AI applies before answering.' }
    }),
    F.tags('A_EVITER', { fr: 'À éviter', en: 'To avoid' }, {
      placeholder: { fr: 'Ex. : jargon, solutions payantes', en: 'E.g. jargon, paid solutions' }
    }),
    F.toggle('QUESTIONS_DABORD', { fr: 'Questions d\'abord', en: 'Questions first' }, {
      help: { fr: "L'IA vous pose jusqu'à 3 questions avant de répondre.", en: 'The AI asks you up to 3 questions before answering.' }
    })
  ],

  prompt: {
    roleFocus: [
      {
        fr: 'Tu es un expert en conception de prompts pour assistants IA : tu sais ce qui rend une consigne claire, complète et fiable (rôle, contexte, tâche découpée, format attendu, contraintes, vérifications).',
        en: 'You are an expert in designing prompts for AI assistants: you know what makes an instruction clear, complete and reliable (role, context, broken-down task, expected format, constraints, checks).',
        when: ameliorer
      },
      {
        fr: 'Ton rôle : {{ROLE}}, avec une solide expérience de terrain.',
        en: 'Your role: {{ROLE}}, with solid hands-on experience.',
        when: all(zero, filled('ROLE'), v => !knownRole(v))
      },
      {
        fr: "Tu es l'expert le plus qualifié pour cette demande : choisis la spécialité la plus pertinente et annonce-la en une ligne au début de ta réponse.",
        en: 'You are the most qualified expert for this request: choose the most relevant specialism and state it in one line at the start of your answer.',
        when: all(zero, missing('ROLE'))
      },
      {
        fr: 'Ta mission : répondre à ma demande avec le niveau d\'exigence d\'un professionnel du domaine.',
        en: 'Your mission: answer my request to the standard of a professional in the field.',
        when: zero
      },
      {
        fr: 'Ta mission : améliorer mon prompt pour obtenir des réponses plus justes et plus utiles, sans en changer l\'intention.',
        en: 'Your mission: improve my prompt so it gets more accurate, more useful answers, without changing its intent.',
        when: ameliorer
      }
    ],
    context: [
      { fr: '{{TYPE_RESULTAT}}', en: '{{TYPE_RESULTAT}}', when: all(zero, filled('TYPE_RESULTAT')) },
      { fr: 'Le prompt est destiné à : {{IA_CIBLE}}.', en: 'The prompt is meant for: {{IA_CIBLE}}.', when: all(ameliorer, isNot('IA_CIBLE', 'toutes')) },
      { fr: 'Le prompt doit fonctionner avec n\'importe quel assistant IA.', en: 'The prompt must work with any AI assistant.', when: all(ameliorer, is('IA_CIBLE', 'toutes')) }
    ],
    data: [
      { tag: { fr: 'demande', en: 'request' }, items: ['OBJECTIF_SM', 'CONTEXTE_SM'] },
      {
        tag: { fr: 'matiere', en: 'material' },
        items: [{
          key: 'MATIERE',
          render: (rows, v, locale) => rows
            .filter(r => r.contenu?.trim())
            .map((r, i) => {
              const tag = `${locale === 'fr' ? 'element' : 'item'}_${i + 1}`
              const title = r.titre?.trim() ? `${locale === 'fr' ? 'Titre : ' : 'Title: '}${r.titre.trim()}\n` : ''
              return `<${tag}>\n${title}${r.contenu.trim()}\n</${tag}>`
            })
            .join('\n')
        }]
      },
      { tag: { fr: 'prompt_actuel', en: 'current_prompt' }, items: [{ key: 'PROMPT_EXISTANT', render: text => text.trim() }] },
      {
        tag: { fr: 'retours', en: 'feedback' },
        items: [
          'PROBLEMES_PROMPT',
          // Améliorer : critères et points à éviter visent les réponses du futur prompt (partir de zéro : contrôle qualité).
          { key: 'CRITERES', render: (list, v, locale) => (v.DEMARCHE === 'ameliorer' ? `${locale === 'fr' ? 'Ce que j\'attends des réponses : ' : 'What I expect from the answers: '}${list.join(', ')}` : '') },
          { key: 'A_EVITER', render: (list, v, locale) => (v.DEMARCHE === 'ameliorer' ? `${locale === 'fr' ? 'Ce que les réponses doivent éviter : ' : 'What the answers must avoid: '}${list.join(', ')}` : '') }
        ]
      }
    ],
    task: [
      // Partir de zéro
      {
        fr: '1. Si un point flou changerait vraiment ta réponse, pose-moi jusqu\'à 3 questions courtes et attends mes réponses avant de continuer. Sinon, réponds directement.',
        en: '1. If something unclear would really change your answer, ask me up to 3 short questions and wait for my answers before going on. Otherwise, answer directly.',
        when: v => v.QUESTIONS_DABORD
      },
      { fr: '2. Reformule en une phrase ce que tu as compris de ma demande.', en: '2. Restate in one sentence what you understood of my request.', when: zero },
      { fr: '{{ITEM}}', en: '{{ITEM}}', each: 'ETAPES', itemKey: 'texte', capitalize: true, when: zero },
      {
        fr: '3. Choisis la démarche la plus adaptée, annonce-la en une ligne, puis produis le résultat demandé.',
        en: '3. Choose the most suitable approach, state it in one line, then produce the requested result.',
        when: all(zero, missing('ETAPES'))
      },
      { fr: '4. Appuie-toi sur la matière fournie et indique quand tu t\'en écartes.', en: '4. Build on the material provided and say when you depart from it.', when: all(zero, filled('MATIERE')) },
      { fr: '5. Propose une variante plus courte, ou d\'un autre ton, du passage le plus important.', en: '5. Offer a shorter variant, or one in another tone, of the most important passage.', when: type('rediger') },
      { fr: '5. Sépare clairement les faits constatés de tes interprétations, puis donne tes conclusions et leurs limites.', en: '5. Clearly separate observed facts from your interpretations, then give your conclusions and their limits.', when: type('analyser') },
      { fr: '5. Découpe le travail en étapes ordonnées, avec pour chacune le livrable, la durée estimée et les dépendances.', en: '5. Break the work into ordered steps, each with its deliverable, estimated duration and dependencies.', when: type('organiser') },
      { fr: '5. Propose plusieurs pistes nettement différentes avant de recommander la meilleure, en une ligne de justification.', en: '5. Offer several clearly different options before recommending the best one, with a one-line rationale.', when: type('imaginer') },
      { fr: '5. Anticipe les 3 objections les plus probables et réponds à chacune.', en: '5. Anticipate the 3 most likely objections and answer each one.', when: type('convaincre') },
      { fr: '5. Explique brièvement tes choix techniques et comment tester le code.', en: '5. Briefly explain your technical choices and how to test the code.', when: type('coder') },
      {
        fr: '6. Termine par les informations qui rendraient ta réponse plus précise.',
        en: '6. End with the information that would make your answer more precise.',
        when: all(zero, formatIs('TEXTE', 'LISTE', 'TABLEAU', 'SLIDES'))
      },

      // Améliorer un prompt existant
      {
        fr: '2. Analyse mon prompt : ce qui est clair, ce qui est ambigu, ce qui manque (rôle, contexte, découpage de la tâche, format, contraintes, vérifications).',
        en: '2. Analyse my prompt: what is clear, what is ambiguous, what is missing (role, context, task breakdown, format, constraints, checks).',
        when: ameliorer
      },
      { fr: '3. Tiens compte des problèmes que j\'ai constatés et corrige leur cause.', en: '3. Take the problems I noticed into account and fix their cause.', when: all(ameliorer, filled('PROBLEMES_PROMPT')) },
      {
        fr: '3. Fais en sorte que le prompt amélioré garantisse mes attentes et exclue ce que je veux éviter (contraintes et contrôle qualité).',
        en: '3. Make sure the improved prompt secures my expectations and rules out what I want to avoid (constraints and quality check).',
        when: all(ameliorer, v => filled('CRITERES')(v) || filled('A_EVITER')(v))
      },
      {
        fr: '4. Réécris le prompt complet, structuré en sections, en gardant toutes mes informations et mon intention.',
        en: '4. Rewrite the complete prompt, structured in sections, keeping all my information and my intent.',
        when: ameliorer
      },
      { fr: '5. Liste les informations que je dois encore fournir, marquées [À COMPLÉTER : …] dans le prompt.', en: '5. List the information I still need to provide, marked [TO FILL IN: …] in the prompt.', when: ameliorer }
    ],
    mode: [
      { fr: '- N\'invente aucun fait, chiffre ou source : si une information manque, écris [INFO MANQUANTE : …].', en: '- Do not invent any fact, figure or source: if information is missing, write [MISSING INFO: …].', when: all(zero, modeIs('FACTUEL')) },
      { fr: '- Les faits fournis sont exacts et prioritaires ; tes propositions personnelles sont étiquetées [PROPOSITION].', en: '- The facts provided are accurate and take priority; your own suggestions are labelled [SUGGESTION].', when: all(zero, modeIs('MIXTE')) },
      { fr: '- Explore librement des pistes originales (audace {{AUDACE}}/5, 1 = sûr, 5 = disruptif) ; les faits fournis restent exacts.', en: '- Freely explore original ideas (boldness {{AUDACE}}/5, 1 = safe, 5 = disruptive); the facts provided stay accurate.', when: all(zero, modeIs('CREATIF')) },
      { fr: '- Améliore la forme et la structure du prompt, sans ajouter de faits que je n\'ai pas donnés.', en: '- Improve the form and structure of the prompt, without adding facts I did not give.', when: all(ameliorer, modeIs('FACTUEL')) },
      { fr: '- Tu peux ajouter des consignes utiles que je n\'avais pas prévues ; signale-les dans la liste des changements.', en: '- You may add useful instructions I had not thought of; flag them in the list of changes.', when: all(ameliorer, modeIs('MIXTE')) },
      { fr: '- Tu peux repenser l\'approche du prompt (audace {{AUDACE}}/5) si cela sert mieux mon intention ; explique pourquoi.', en: '- You may rethink the prompt\'s approach (boldness {{AUDACE}}/5) if that better serves my intent; explain why.', when: all(ameliorer, modeIs('CREATIF')) }
    ],
    format: [
      { fr: 'Texte structuré avec des intertitres courts.', en: 'Structured text with short headings.', when: all(zero, formatIs('TEXTE')) },
      { fr: 'Listes hiérarchisées, une idée par puce.', en: 'Nested lists, one idea per bullet.', when: formatIs('LISTE') },
      { fr: 'Un tableau Markdown avec les colonnes les plus utiles pour ma demande, suivi d\'une synthèse de 3 lignes.', en: 'A Markdown table with the columns most useful for my request, followed by a 3-line summary.', when: formatIs('TABLEAU') },
      { fr: 'Un plan de présentation : une slide par partie, avec un titre, 3 à 5 puces et des notes orateur.', en: 'A presentation outline: one slide per part, with a title, 3 to 5 bullets and speaker notes.', when: formatIs('SLIDES') },
      { fr: 'Uniquement du CSV, sans texte avant ou après. Séparateur « ; », première ligne = en-têtes adaptés à ma demande.', en: 'CSV only, with no text before or after. Separator ";", first row = headers suited to my request.', when: formatIs('CSV') },
      { fr: 'Uniquement du JSON valide, sans texte avant ou après, avec des clés claires et cohérentes.', en: 'Valid JSON only, with no text before or after, with clear and consistent keys.', when: formatIs('JSON') },
      { fr: 'Le code dans des blocs ``` avec le langage indiqué.', en: 'Code in ``` blocks with the language stated.', when: all(type('coder'), formatIs('TEXTE', 'LISTE')) },
      {
        fr: 'D\'abord le prompt amélioré complet, dans un bloc de code prêt à copier. Puis les principaux changements et leur raison (5 points maximum). Puis les informations à compléter.',
        en: 'First the complete improved prompt, in a code block ready to copy. Then the main changes and why (5 points maximum). Then the information to fill in.',
        when: ameliorer
      }
    ],
    constraints: [
      { fr: '- À éviter : {{ITEM}}.', en: '- Avoid: {{ITEM}}.', each: 'A_EVITER', when: zero },
      { fr: '- Suis mes étapes dans l\'ordre, sans en sauter.', en: '- Follow my steps in order, without skipping any.', when: all(zero, filled('ETAPES')) },
      { fr: '- Pas de formules creuses ni de clichés.', en: '- No empty phrases or clichés.', when: type('rediger', 'convaincre') },
      { fr: '- N\'utilise que des fonctions, bibliothèques et API qui existent ; si tu as un doute, dis-le.', en: '- Only use functions, libraries and APIs that exist; if in doubt, say so.', when: type('coder') },
      { fr: '- Ne réponds pas au prompt : améliore-le seulement.', en: '- Do not answer the prompt: only improve it.', when: ameliorer },
      { fr: '- Garde la langue de mon prompt d\'origine pour le prompt amélioré.', en: '- Keep the language of my original prompt for the improved prompt.', when: ameliorer }
    ],
    quality: [
      { fr: '- [ ] La réponse traite exactement ma demande, sans hors-sujet.', en: '- [ ] The answer addresses exactly my request, with nothing off-topic.', when: zero },
      { fr: '- [ ] {{ITEM}}', en: '- [ ] {{ITEM}}', each: 'CRITERES', capitalize: true, when: zero },
      { fr: '- [ ] Aucun des points à éviter n\'apparaît.', en: '- [ ] None of the points to avoid appears.', when: all(zero, filled('A_EVITER')) },
      { fr: '- [ ] Le prompt amélioré contient un rôle, le contexte, une tâche découpée, le format attendu et des contraintes.', en: '- [ ] The improved prompt contains a role, the context, a broken-down task, the expected format and constraints.', when: ameliorer },
      { fr: '- [ ] Rien de l\'intention ni des informations d\'origine n\'est perdu.', en: '- [ ] Nothing of the original intent or information is lost.', when: ameliorer }
    ]
  }
}

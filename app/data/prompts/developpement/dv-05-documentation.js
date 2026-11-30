/**
 * DV-05 — Rédiger une documentation technique (README, API, installation, architecture, ADR).
 * Le type fixe les sections ; aucune commande ni point d'accès inventé.
 */
import { F } from '../fields.js'
import { DEV } from './fields.js'
import { is, modeIs } from '../helpers.js'

const TYPES = [
  { value: 'readme', label: { fr: 'README', en: 'README' }, prompt: { fr: 'le README', en: 'the README' } },
  { value: 'api', label: { fr: 'Documentation d\'API', en: 'API docs' }, prompt: { fr: 'la documentation de l\'API', en: 'the API documentation' } },
  { value: 'installation', label: { fr: 'Guide d\'installation', en: 'Setup guide' }, prompt: { fr: 'le guide d\'installation', en: 'the setup guide' } },
  { value: 'architecture', label: { fr: 'Architecture', en: 'Architecture' }, prompt: { fr: 'la documentation d\'architecture', en: 'the architecture documentation' } },
  { value: 'adr', label: { fr: 'Décision d\'architecture (ADR)', en: 'Architecture decision (ADR)' }, prompt: { fr: 'un enregistrement de décision d\'architecture (ADR)', en: 'an architecture decision record (ADR)' } }
]

const LECTEURS = [
  { value: 'contributeurs', label: { fr: 'Contributeurs', en: 'Contributors' }, prompt: { fr: 'des développeurs qui vont contribuer', en: 'developers who will contribute' } },
  { value: 'utilisateurs', label: { fr: 'Utilisateurs', en: 'Users' }, prompt: { fr: 'des développeurs qui vont utiliser le projet', en: 'developers who will use the project' } },
  { value: 'debutants', label: { fr: 'Débutants', en: 'Beginners' }, prompt: { fr: 'des débutants', en: 'beginners' } }
]

const adr = is('TYPE_DOC', 'adr')
const byType = map => v => map[v.TYPE_DOC] ?? map.default

const SECTIONS = {
  readme: {
    fr: '2. Rédige le README avec ces sections : titre et description en une phrase, fonctionnalités, prérequis, installation, utilisation, scripts disponibles, structure du projet, contribution, licence.',
    en: '2. Write the README with these sections: title and one-sentence description, features, prerequisites, installation, usage, available scripts, project structure, contributing, licence.'
  },
  api: {
    fr: '2. Pour chaque point d\'accès présent dans les données : méthode, URL, paramètres, corps de requête, réponses avec leurs codes, et un exemple de requête et de réponse. Ajoute une section sur l\'authentification et les erreurs communes.',
    en: '2. For each endpoint in the data: method, URL, parameters, request body, responses with status codes, and a request and response example. Add a section on authentication and common errors.'
  },
  installation: {
    fr: '2. Rédige le guide : prérequis avec leurs versions, étapes numérotées avec les commandes, comment vérifier que tout fonctionne, problèmes fréquents et leurs solutions.',
    en: '2. Write the guide: prerequisites with versions, numbered steps with commands, how to check everything works, common problems and fixes.'
  },
  architecture: {
    fr: '2. Rédige la documentation : vue d\'ensemble, composants et responsabilités, flux de données avec un diagramme Mermaid, choix techniques et leurs raisons, points d\'extension.',
    en: '2. Write the documentation: overview, components and responsibilities, data flow with a Mermaid diagram, technical choices and their reasons, extension points.'
  },
  adr: {
    fr: '2. Rédige l\'ADR : titre, statut (Proposé), date, contexte, options envisagées avec avantages et inconvénients, décision, conséquences positives et négatives.',
    en: '2. Write the ADR: title, status (Proposed), date, context, options considered with pros and cons, decision, positive and negative consequences.'
  }
}

export default {
  id: 'dv-05',
  domain: 'developpement',
  kinds: ['rediger'],
  icon: 'book-open',
  version: '1.0.0',
  slug: { fr: 'documentation-technique', en: 'technical-documentation' },
  title: { fr: 'Rédiger une documentation technique', en: 'Write technical documentation' },
  summary: {
    fr: 'README, documentation d\'API, guide d\'installation, architecture ou ADR : un Markdown prêt à commiter.',
    en: 'README, API docs, setup guide, architecture or ADR: Markdown ready to commit.'
  },

  roles: ['tech-writer', 'architecte', 'lead-dev'],
  defaultRole: 'tech-writer',
  modes: ['FACTUEL'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('chips', 'TYPE_DOC', { fr: 'Type de document', en: 'Document type' }, TYPES),
    F.text('NOM_PROJET', { fr: 'Nom du projet', en: 'Project name' }, { required: true, placeholder: { fr: 'Ex. : Promptfolio', en: 'E.g. Promptfolio' } }),
    F.textarea('DESCRIPTION_PROJET', byType({
      adr: { fr: 'La décision à documenter', en: 'The decision to document' },
      default: { fr: 'Ce que fait le projet', en: 'What the project does' }
    }), {
      required: true,
      promptLabel: byType({ adr: { fr: 'Décision', en: 'Decision' }, default: { fr: 'Description', en: 'Description' } }),
      placeholder: byType({
        adr: { fr: 'Ex. : générer le site en statique avec Nuxt plutôt qu\'une SPA Vue', en: 'E.g. build the site statically with Nuxt rather than a Vue SPA' },
        default: { fr: 'Ex. : générateur de prompts professionnels, 100 % dans le navigateur', en: 'E.g. professional prompt generator, 100% in the browser' }
      })
    }),
    F.textarea('OPTIONS_ADR', { fr: 'Options envisagées', en: 'Options considered' }, {
      showIf: adr,
      placeholder: { fr: 'Ex. : SPA Vue, Nuxt en SSR, Nuxt en génération statique', en: 'E.g. Vue SPA, Nuxt SSR, Nuxt static generation' }
    }),
    DEV.stack({ required: false }),
    DEV.code('STRUCTURE', { fr: 'Structure ou extrait de code', en: 'Structure or code excerpt' }, {
      help: { fr: 'Arborescence, routes d\'API, fichier de configuration, package.json…', en: 'File tree, API routes, config file, package.json…' }
    }),
    DEV.code('COMMANDES', { fr: 'Commandes', en: 'Commands' }, {
      showIf: is('TYPE_DOC', 'readme', 'installation'),
      placeholder: { fr: 'npm install\nnpm run dev\nnpm test', en: 'npm install\nnpm run dev\nnpm test' }
    }),
    F.choice('chips', 'LECTEUR', { fr: 'Lecteur visé', en: 'Intended reader' }, LECTEURS, { showIf: v => !adr(v) })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire une documentation qui permet de comprendre et d\'utiliser le projet sans poser de question à son auteur.',
      en: 'Your mission: write documentation that lets people understand and use the project without asking its author.'
    },
    context: [
      { fr: 'Je dois rédiger {{TYPE_DOC}} du projet décrit dans <projet>.', en: 'I need to write {{TYPE_DOC}} for the project described in <project>.', when: v => !adr(v) },
      { fr: 'Je dois rédiger {{TYPE_DOC}} pour le projet décrit dans <projet>.', en: 'I need to write {{TYPE_DOC}} for the project described in <project>.', when: adr },
      { fr: 'Lecteurs : {{LECTEUR}}.', en: 'Readers: {{LECTEUR}}.', when: v => !adr(v) }
    ],
    data: [
      { tag: { fr: 'projet', en: 'project' }, items: ['NOM_PROJET', 'STACK', 'DESCRIPTION_PROJET', 'OPTIONS_ADR', 'COMMANDES', 'STRUCTURE'] }
    ],
    task: [
      { fr: '1. Repère dans les données ce qui est documenté, et ce qui manque pour ce type de document.', en: '1. Identify in the data what is documented, and what is missing for this type of document.' },
      ...Object.entries(SECTIONS).map(([type, text]) => ({ ...text, when: is('TYPE_DOC', type) })),
      {
        fr: '3. Explique chaque étape sans supposer de connaissances préalables, et définis les termes techniques à leur première apparition.',
        en: '3. Explain each step without assuming prior knowledge, and define technical terms when they first appear.',
        when: is('LECTEUR', 'debutants')
      },
      { fr: '4. Termine par la liste des éléments [À COMPLÉTER].', en: '4. End with the list of [TO COMPLETE] items.' }
    ],
    mode: [
      {
        fr: '- N\'invente ni commande, ni variable d\'environnement, ni point d\'accès, ni option absents des données : écris [À COMPLÉTER : …].',
        en: '- Do not invent any command, environment variable, endpoint or option missing from the data: write [TO COMPLETE: …].',
        when: modeIs('FACTUEL')
      }
    ],
    format: [
      {
        fr: 'Le document en Markdown, prêt à commiter, entouré de quatre accents graves (````markdown … ````) pour pouvoir contenir des blocs de code. Puis la liste des éléments à compléter, hors du bloc.',
        en: 'The document in Markdown, ready to commit, wrapped in four backticks (````markdown … ````) so it can contain code blocks. Then the list of items to complete, outside the block.'
      }
    ],
    constraints: [
      { fr: '- Les exemples de code et de commandes doivent fonctionner tels quels avec les données fournies.', en: '- Code and command examples must work as-is with the data provided.' },
      { fr: '- Phrases courtes, titres explicites, une idée par paragraphe.', en: '- Short sentences, explicit headings, one idea per paragraph.' }
    ],
    quality: [
      { fr: '- [ ] Toutes les sections du type demandé sont présentes, remplies ou marquées [À COMPLÉTER].', en: '- [ ] All sections for the requested type are present, filled or marked [TO COMPLETE].' },
      { fr: '- [ ] Aucune commande ni aucun point d\'accès n\'a été inventé.', en: '- [ ] No command or endpoint has been invented.' }
    ]
  }
}

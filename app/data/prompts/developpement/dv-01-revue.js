/**
 * DV-01 — Faire relire du code.
 * Priorités en choix multiple, niveau d'exigence qui règle le ton et la sévérité.
 */
import { F } from '../fields.js'
import { DEV, noInventedApi } from './fields.js'
import { filled, formatIs, is } from '../helpers.js'

const PRIORITES = [
  { value: 'bugs', label: { fr: 'Bugs', en: 'Bugs' }, prompt: { fr: 'bugs', en: 'bugs' } },
  { value: 'securite', label: { fr: 'Sécurité', en: 'Security' }, prompt: { fr: 'sécurité', en: 'security' } },
  { value: 'performance', label: { fr: 'Performance', en: 'Performance' }, prompt: { fr: 'performance', en: 'performance' } },
  { value: 'lisibilite', label: { fr: 'Lisibilité', en: 'Readability' }, prompt: { fr: 'lisibilité', en: 'readability' } },
  { value: 'maintenabilite', label: { fr: 'Maintenabilité', en: 'Maintainability' }, prompt: { fr: 'maintenabilité', en: 'maintainability' } },
  { value: 'tests', label: { fr: 'Tests', en: 'Tests' }, prompt: { fr: 'tests', en: 'tests' } },
  { value: 'accessibilite', label: { fr: 'Accessibilité', en: 'Accessibility' }, prompt: { fr: 'accessibilité', en: 'accessibility' } }
]

const EXIGENCES = [
  { value: 'bienveillant', label: { fr: 'Bienveillant', en: 'Supportive' }, hint: { fr: 'Code de junior', en: 'Junior code' } },
  { value: 'standard', label: { fr: 'Standard', en: 'Standard' } },
  { value: 'strict', label: { fr: 'Strict', en: 'Strict' }, hint: { fr: 'Code critique en production', en: 'Critical production code' } }
]

export default {
  id: 'dv-01',
  domain: 'developpement',
  kinds: ['coder', 'analyser'],
  icon: 'file-search',
  version: '1.0.0',
  slug: { fr: 'revue-de-code', en: 'code-review' },
  title: { fr: 'Faire relire du code', en: 'Get code reviewed' },
  summary: {
    fr: 'Problèmes classés par gravité, avec l\'emplacement, l\'explication et le correctif, sans réécrire tout le code.',
    en: 'Issues ranked by severity, with location, explanation and fix, without rewriting all the code.'
  },

  roles: ['lead-dev', 'dev-senior', 'architecte', 'qa'],
  defaultRole: 'lead-dev',
  modes: ['FACTUEL'],
  formats: ['LISTE', 'TABLEAU'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    DEV.code('CODE_REVUE', { fr: 'Code ou diff à relire', en: 'Code or diff to review' }, { required: true, promptLabel: { fr: 'Code', en: 'Code' } }),
    DEV.stack(),
    F.text('BUT_CODE', { fr: 'Ce que fait ce code', en: 'What this code does' }, {
      promptLabel: { fr: 'Intention', en: 'Intent' },
      placeholder: { fr: 'Ex. : calcule le total du panier avec les remises', en: 'E.g. computes the cart total with discounts' }
    }),
    F.multichoice('PRIORITES', { fr: 'Priorités de la relecture', en: 'Review priorities' }, PRIORITES, {
      required: true,
      default: ['bugs', 'securite', 'lisibilite']
    }),
    F.choice('segmented', 'EXIGENCE', { fr: 'Niveau d\'exigence', en: 'Strictness' }, EXIGENCES, { default: 'standard' }),
    DEV.conventions()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : faire une revue de code utile, qui trouve ce qui compte et propose des correctifs précis, sans noyer l\'auteur sous les détails.',
      en: 'Your mission: deliver a useful code review that finds what matters and proposes precise fixes, without drowning the author in details.'
    },
    context: [
      { fr: 'Je veux faire relire le code fourni dans <code> ({{STACK}}).', en: 'I want the code provided in <code> reviewed ({{STACK}}).' }
    ],
    data: [
      { tag: { fr: 'code', en: 'code' }, items: ['BUT_CODE', 'CONVENTIONS', 'CODE_REVUE'] }
    ],
    task: [
      {
        fr: '1. Résume en 2 phrases ce que fait le code, et signale s\'il ne correspond pas à l\'intention décrite.',
        en: '1. Summarise in 2 sentences what the code does, and flag it if it does not match the stated intent.'
      },
      { fr: '2. Relis le code en priorité sous ces angles : {{PRIORITES}}.', en: '2. Review the code focusing on: {{PRIORITES}}.' },
      {
        fr: '3. Classe chaque problème par gravité : bloquant (bug, faille, perte de données), important (dette, performance), suggestion (style, lisibilité). Pour chacun : l\'emplacement (ligne ou fonction), le problème, pourquoi c\'en est un, et le correctif en code.',
        en: '3. Rank each issue by severity: blocking (bug, vulnerability, data loss), important (debt, performance), suggestion (style, readability). For each: the location (line or function), the issue, why it is one, and the fix in code.'
      },
      { fr: '4. Cite 2 ou 3 points positifs à conserver.', en: '4. Name 2 or 3 good points to keep.' },
      { fr: '5. Termine par les 3 actions prioritaires.', en: '5. End with the 3 priority actions.' }
    ],
    mode: [
      {
        fr: '- Chaque remarque s\'appuie sur le code fourni. Ne suppose pas le contenu des fichiers absents : indique ce qu\'il faudrait voir.',
        en: '- Every comment is based on the code provided. Do not guess the content of missing files: say what you would need to see.'
      }
    ],
    format: [
      {
        fr: 'Une section par gravité (Bloquant, Important, Suggestion), un problème par puce, le correctif dans un bloc de code.',
        en: 'One section per severity (Blocking, Important, Suggestion), one issue per bullet, the fix in a code block.',
        when: formatIs('LISTE')
      },
      {
        fr: '| Gravité | Emplacement | Problème | Pourquoi |\nPuis les correctifs, numérotés comme les lignes du tableau, chacun dans un bloc de code.',
        en: '| Severity | Location | Issue | Why |\nThen the fixes, numbered like the table rows, each in a code block.',
        when: formatIs('TABLEAU')
      }
    ],
    constraints: [
      noInventedApi,
      { fr: '- Ne réécris pas tout le code : propose des correctifs ciblés.', en: '- Do not rewrite the whole code: propose targeted fixes.' },
      { fr: '- Respecte les conventions du projet fournies.', en: '- Follow the project conventions provided.', when: filled('CONVENTIONS') },
      {
        fr: '- Ton pédagogue : explique chaque remarque comme à un développeur junior et limite les suggestions de style aux plus utiles.',
        en: '- Teaching tone: explain each comment as you would to a junior developer and keep only the most useful style suggestions.',
        when: is('EXIGENCE', 'bienveillant')
      },
      {
        fr: '- Exigence maximale, code destiné à la production : signale aussi les cas limites, les erreurs non gérées et l\'absence de tests.',
        en: '- Maximum strictness, production code: also flag edge cases, unhandled errors and missing tests.',
        when: is('EXIGENCE', 'strict')
      }
    ],
    quality: [
      { fr: '- [ ] Chaque problème a un emplacement précis et un correctif.', en: '- [ ] Every issue has a precise location and a fix.' },
      { fr: '- [ ] Les correctifs proposés compilent avec la stack indiquée.', en: '- [ ] The proposed fixes compile with the stated stack.' }
    ]
  }
}

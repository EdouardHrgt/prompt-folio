/**
 * DV-02 — Déboguer une erreur.
 * Causes classées par probabilité avec leur vérification ; piste spécifique si le bug est intermittent.
 */
import { F } from '../fields.js'
import { DEV, noInventedApi } from './fields.js'
import { filled, isNot } from '../helpers.js'

const FREQUENCES = [
  { value: 'toujours', label: { fr: 'Toujours', en: 'Always' }, prompt: { fr: 'à chaque fois', en: 'every time' } },
  { value: 'parfois', label: { fr: 'Parfois', en: 'Sometimes' }, prompt: { fr: 'de façon intermittente', en: 'intermittently' } },
  { value: 'une-fois', label: { fr: 'Une seule fois', en: 'Only once' }, prompt: { fr: 'une seule fois', en: 'only once' } }
]

export default {
  id: 'dv-02',
  domain: 'developpement',
  kinds: ['coder'],
  icon: 'bug',
  version: '1.0.0',
  slug: { fr: 'deboguer-une-erreur', en: 'debug-an-error' },
  title: { fr: 'Déboguer une erreur', en: 'Debug an error' },
  summary: {
    fr: 'L\'erreur expliquée, les causes classées par probabilité avec la façon de les vérifier, le correctif et son test.',
    en: 'The error explained, causes ranked by likelihood with how to check them, the fix and its test.'
  },

  roles: ['dev-senior', 'lead-dev', 'qa'],
  defaultRole: 'dev-senior',
  modes: ['FACTUEL'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    DEV.code('ERREUR', { fr: 'Message d\'erreur ou symptôme', en: 'Error message or symptom' }, {
      required: true,
      help: { fr: 'Le message complet avec la pile d\'appels, ou ce que vous observez.', en: 'The full message with the stack trace, or what you observe.' },
      placeholder: { fr: 'TypeError: Cannot read properties of undefined (reading \'map\')…', en: 'TypeError: Cannot read properties of undefined (reading \'map\')…' }
    }),
    DEV.code('CODE_BUG', { fr: 'Code concerné', en: 'Relevant code' }),
    DEV.stack(),
    F.text('ENVIRONNEMENT', { fr: 'Environnement', en: 'Environment' }, {
      placeholder: { fr: 'Ex. : Node 22, Windows 11, Chrome 131', en: 'E.g. Node 22, Windows 11, Chrome 131' }
    }),
    F.text('ATTENDU', { fr: 'Ce qui devrait se passer', en: 'What should happen' }, {
      promptLabel: { fr: 'Comportement attendu', en: 'Expected behaviour' }
    }),
    F.choice('chips', 'FREQUENCE', { fr: 'Le problème se produit', en: 'The problem happens' }, FREQUENCES),
    F.textarea('DEJA_TENTE', { fr: 'Ce que vous avez déjà essayé', en: 'What you have already tried' }, {
      promptLabel: { fr: 'Déjà tenté', en: 'Already tried' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : remonter méthodiquement à la cause du problème, la corriger et empêcher qu\'il revienne.',
      en: 'Your mission: trace the problem methodically to its cause, fix it and stop it from coming back.'
    },
    context: [
      { fr: 'J\'ai un problème dans un projet {{STACK}}, qui se produit {{FREQUENCE}}. Les détails sont dans <bug>.', en: 'I have a problem in a {{STACK}} project, which happens {{FREQUENCE}}. Details are in <bug>.' }
    ],
    data: [
      { tag: { fr: 'bug', en: 'bug' }, items: ['ENVIRONNEMENT', 'ATTENDU', 'DEJA_TENTE', 'ERREUR', 'CODE_BUG'] }
    ],
    task: [
      { fr: '1. Explique en langage clair ce que signifie l\'erreur.', en: '1. Explain in plain language what the error means.' },
      {
        fr: '2. Liste 3 à 5 causes possibles, de la plus probable à la moins probable, en t\'appuyant sur le code et l\'environnement fournis. Pour chacune : comment la vérifier (commande, log à ajouter, point d\'arrêt).',
        en: '2. List 3 to 5 possible causes, from most to least likely, based on the code and environment provided. For each: how to check it (command, log to add, breakpoint).'
      },
      {
        fr: '3. Le problème n\'est pas systématique : examine en priorité les causes liées au temps, à l\'ordre d\'exécution, au cache, à la concurrence ou à l\'environnement.',
        en: '3. The problem is not systematic: look first at causes related to timing, execution order, caching, concurrency or environment.',
        when: isNot('FREQUENCE', 'toujours')
      },
      { fr: '4. Écarte les pistes déjà tentées, ou explique pourquoi elles n\'ont pas suffi.', en: '4. Rule out what has already been tried, or explain why it was not enough.', when: filled('DEJA_TENTE') },
      { fr: '5. Propose le correctif de la cause la plus probable, en code.', en: '5. Propose the fix for the most likely cause, in code.' },
      { fr: '6. Propose un test qui échoue avant le correctif et réussit après.', en: '6. Propose a test that fails before the fix and passes after.' }
    ],
    mode: [
      {
        fr: '- Appuie-toi sur le message, le code et l\'environnement fournis. Si le code concerné manque, dis quel fichier ou quelle fonction il faudrait voir.',
        en: '- Rely on the message, code and environment provided. If the relevant code is missing, say which file or function you would need to see.'
      }
    ],
    format: [
      { fr: 'Une section par étape, avec un intitulé court ; le code dans des blocs de code.', en: 'One section per step, with a short heading; code in code blocks.' }
    ],
    constraints: [
      noInventedApi,
      { fr: '- Ne propose pas de désactiver une vérification (types, sécurité, lint) pour faire disparaître l\'erreur.', en: '- Do not suggest disabling a check (types, security, lint) to make the error go away.' }
    ],
    quality: [
      { fr: '- [ ] Chaque cause proposée s\'accompagne d\'un moyen de la vérifier.', en: '- [ ] Every proposed cause comes with a way to check it.' },
      { fr: '- [ ] Le correctif traite la cause, pas seulement le symptôme.', en: '- [ ] The fix addresses the cause, not just the symptom.' }
    ]
  }
}

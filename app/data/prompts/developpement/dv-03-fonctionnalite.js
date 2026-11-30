/**
 * DV-03 — Développer une fonctionnalité.
 * Aperçu activé par défaut : l'IA présente son plan avant d'écrire le code.
 */
import { F } from '../fields.js'
import { DEV, noInventedApi } from './fields.js'
import { all, filled, has, is, missing, modeIs } from '../helpers.js'

const CONTRAINTES = [
  {
    value: 'sans-dependance',
    label: { fr: 'Pas de nouvelle dépendance', en: 'No new dependency' },
    rule: { fr: '- Aucune nouvelle dépendance : uniquement la bibliothèque standard et ce que le projet utilise déjà.', en: '- No new dependency: only the standard library and what the project already uses.' }
  },
  {
    value: 'navigateurs',
    label: { fr: 'Compatibilité navigateurs', en: 'Browser support' },
    rule: { fr: '- Compatible avec les deux dernières versions des navigateurs courants, sans API expérimentale.', en: '- Compatible with the last two versions of mainstream browsers, with no experimental API.' }
  },
  {
    value: 'accessibilite',
    label: { fr: 'Accessibilité', en: 'Accessibility' },
    rule: { fr: '- Accessible : HTML sémantique, navigation au clavier, libellés pour les lecteurs d\'écran.', en: '- Accessible: semantic HTML, keyboard navigation, labels for screen readers.' }
  },
  {
    value: 'performance',
    label: { fr: 'Performance', en: 'Performance' },
    rule: { fr: '- Attention à la performance : pas de traitement inutile dans les boucles, les requêtes ou les rendus.', en: '- Mind performance: no unnecessary work in loops, queries or renders.' }
  },
  {
    value: 'securite',
    label: { fr: 'Sécurité', en: 'Security' },
    rule: { fr: '- Sécurité : valide les entrées, échappe les sorties, aucun secret dans le code.', en: '- Security: validate inputs, escape outputs, no secrets in code.' }
  }
]

const EXPLICATIONS = [
  { value: 'commente', label: { fr: 'Code commenté', en: 'Commented code' } },
  { value: 'code-seul', label: { fr: 'Code seul', en: 'Code only' } },
  { value: 'pas-a-pas', label: { fr: 'Pas à pas', en: 'Step by step' } }
]

export default {
  id: 'dv-03',
  domain: 'developpement',
  kinds: ['coder'],
  icon: 'code-xml',
  version: '1.0.0',
  slug: { fr: 'developper-une-fonctionnalite', en: 'build-a-feature' },
  title: { fr: 'Développer une fonctionnalité', en: 'Build a feature' },
  summary: {
    fr: 'Le plan d\'abord, puis le code complet fichier par fichier, les tests et la façon de l\'intégrer.',
    en: 'The plan first, then the complete code file by file, the tests and how to integrate it.'
  },

  roles: ['dev-senior', 'lead-dev', 'architecte'],
  defaultRole: 'dev-senior',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: true, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.textarea('FONCTIONNALITE', { fr: 'Ce que doit faire la fonctionnalité', en: 'What the feature must do' }, {
      required: true,
      promptLabel: { fr: 'Fonctionnalité', en: 'Feature' },
      placeholder: { fr: 'Ex. : un bouton « Copier » qui copie le prompt et affiche une confirmation pendant 2 secondes', en: 'E.g. a "Copy" button that copies the prompt and shows a confirmation for 2 seconds' }
    }),
    DEV.stack(),
    DEV.code('CODE_EXISTANT', { fr: 'Code existant à respecter', en: 'Existing code to follow' }, {
      help: { fr: 'Facultatif : un composant, un modèle ou un fichier voisin, pour que le style soit cohérent.', en: 'Optional: a component, model or nearby file, so the style stays consistent.' }
    }),
    F.multichoice('CONTRAINTES_DEV', { fr: 'Contraintes', en: 'Constraints' }, CONTRAINTES),
    F.toggle('TESTS', { fr: 'Écrire les tests', en: 'Write the tests' }, { default: true }),
    F.text('FRAMEWORK_TESTS', { fr: 'Framework de test', en: 'Test framework' }, {
      showIf: filled('TESTS'),
      placeholder: { fr: 'Ex. : Vitest', en: 'E.g. Vitest' }
    }),
    F.choice('segmented', 'EXPLICATION', { fr: 'Niveau d\'explication', en: 'Level of explanation' }, EXPLICATIONS),
    DEV.conventions()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : implémenter la fonctionnalité demandée avec un code simple, complet, testé et cohérent avec le projet.',
      en: 'Your mission: implement the requested feature with simple, complete, tested code consistent with the project.'
    },
    context: [
      { fr: 'Je dois développer la fonctionnalité décrite dans <demande>, dans un projet {{STACK}}.', en: 'I need to build the feature described in <request>, in a {{STACK}} project.' }
    ],
    data: [
      { tag: { fr: 'demande', en: 'request' }, items: ['FONCTIONNALITE', 'CONVENTIONS', 'CODE_EXISTANT'] }
    ],
    task: [
      {
        fr: '1. Reformule la fonctionnalité en critères vérifiables et liste les cas limites (entrées vides, erreurs, états de chargement…).',
        en: '1. Restate the feature as verifiable criteria and list the edge cases (empty inputs, errors, loading states…).'
      },
      { fr: '2. Présente un plan court : fichiers à créer ou modifier, et l\'approche retenue.', en: '2. Present a short plan: files to create or change, and the chosen approach.' },
      { fr: '3. Écris le code complet, fichier par fichier, chaque fichier précédé de son chemin.', en: '3. Write the complete code, file by file, each preceded by its path.' },
      {
        fr: '4. Respecte le style, les noms et l\'architecture du code existant, et ne modifie que le nécessaire.',
        en: '4. Follow the style, naming and architecture of the existing code, and change only what is needed.',
        when: filled('CODE_EXISTANT')
      },
      { fr: '5. Écris les tests avec {{FRAMEWORK_TESTS}}, cas limites compris.', en: '5. Write the tests with {{FRAMEWORK_TESTS}}, edge cases included.', when: all(filled('TESTS'), filled('FRAMEWORK_TESTS')) },
      { fr: '5. Écris les tests avec le framework de test habituel de la stack, cas limites compris.', en: '5. Write the tests with the stack\'s usual test framework, edge cases included.', when: all(filled('TESTS'), missing('FRAMEWORK_TESTS')) },
      { fr: '6. Explique comment intégrer et lancer, puis les limites connues.', en: '6. Explain how to integrate and run it, then the known limitations.' }
    ],
    mode: [
      { fr: '- Implémente exactement ce qui est demandé, sans fonctionnalité en plus.', en: '- Implement exactly what is requested, with no extra feature.', when: modeIs('FACTUEL') },
      {
        fr: '- Implémente ce qui est demandé ; une amélioration que tu juges utile est proposée à part, étiquetée [SUGGESTION], sans être codée.',
        en: '- Implement what is requested; any improvement you think useful is suggested separately, labelled [SUGGESTION], without being coded.',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Les sections dans l\'ordre de la tâche ; chaque fichier dans son propre bloc de code, avec le langage indiqué.', en: 'Sections in task order; each file in its own code block, with the language stated.' }
    ],
    constraints: [
      noInventedApi,
      { fr: '- Code complet et exécutable : pas de « … » ni de « à compléter » dans le code.', en: '- Complete, runnable code: no "…" or "to do" in the code.' },
      ...CONTRAINTES.map(c => ({ ...c.rule, when: has('CONTRAINTES_DEV', c.value) })),
      { fr: '- Pas d\'explication hors du plan et de l\'intégration ; des commentaires seulement là où le code n\'est pas évident.', en: '- No explanation beyond the plan and integration; comments only where the code is not obvious.', when: is('EXPLICATION', 'code-seul') },
      { fr: '- Commente les passages non évidents.', en: '- Comment the non-obvious parts.', when: is('EXPLICATION', 'commente') },
      {
        fr: '- Avant chaque fichier, explique en quelques phrases ce qu\'il fait et pourquoi, comme à un développeur qui découvre la stack.',
        en: '- Before each file, explain in a few sentences what it does and why, as to a developer new to the stack.',
        when: is('EXPLICATION', 'pas-a-pas')
      }
    ],
    quality: [
      { fr: '- [ ] Chaque critère de l\'étape 1 est couvert par le code.', en: '- [ ] Every criterion from step 1 is covered by the code.' },
      { fr: '- [ ] Chaque cas limite a un test.', en: '- [ ] Every edge case has a test.', when: filled('TESTS') },
      { fr: '- [ ] Aucun fichier n\'est tronqué.', en: '- [ ] No file is truncated.' }
    ]
  }
}

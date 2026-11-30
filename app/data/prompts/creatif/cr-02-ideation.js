/**
 * CR-02 — Trouver des idées (brainstorming structuré).
 * Méthodes de créativité en choix multiple, idées évaluées sur des critères choisis, premiers pas concrets.
 */
import { F } from '../fields.js'
import { filled, formatIs, missing, modeIs } from '../helpers.js'

const METHODES = [
  { value: 'scamper', label: { fr: 'SCAMPER', en: 'SCAMPER' }, hint: { fr: 'Substituer, combiner, adapter, modifier, détourner, éliminer, inverser', en: 'Substitute, combine, adapt, modify, put to other use, eliminate, reverse' }, prompt: { fr: 'SCAMPER (substituer, combiner, adapter, modifier, détourner, éliminer, inverser)', en: 'SCAMPER (substitute, combine, adapt, modify, put to other use, eliminate, reverse)' } },
  { value: 'inversion', label: { fr: 'Inversion', en: 'Reverse thinking' }, hint: { fr: 'Comment aggraver le problème, puis inverser chaque réponse', en: 'How to make the problem worse, then reverse each answer' }, prompt: { fr: 'inversion (chercher comment aggraver le problème, puis inverser chaque réponse)', en: 'reverse thinking (find ways to make the problem worse, then reverse each answer)' } },
  { value: 'analogies', label: { fr: 'Autres secteurs', en: 'Other industries' }, hint: { fr: 'Comment un autre secteur résoudrait-il ce problème ?', en: 'How would another industry solve this?' }, prompt: { fr: 'analogies (comment d\'autres secteurs résolvent un problème semblable)', en: 'analogies (how other industries solve a similar problem)' } },
  { value: 'contraintes', label: { fr: 'Contraintes extrêmes', en: 'Extreme constraints' }, hint: { fr: '« Sans budget », « en une semaine »…', en: '"No budget", "in one week"…' }, prompt: { fr: 'contraintes extrêmes (sans budget, en une semaine, dix fois plus grand…)', en: 'extreme constraints (no budget, in one week, ten times bigger…)' } },
  { value: 'et-si', label: { fr: '« Et si… »', en: '"What if…"' }, prompt: { fr: '« et si… » (remettre en cause une évidence du sujet)', en: '"what if…" (challenge an assumption about the topic)' } }
]

const CRITERES = [
  { value: 'impact', label: { fr: 'Impact', en: 'Impact' }, prompt: { fr: 'impact', en: 'impact' } },
  { value: 'faisabilite', label: { fr: 'Faisabilité', en: 'Feasibility' }, prompt: { fr: 'faisabilité', en: 'feasibility' } },
  { value: 'cout', label: { fr: 'Coût', en: 'Cost' }, prompt: { fr: 'coût (plus c\'est bas, mieux c\'est)', en: 'cost (lower is better)' } },
  { value: 'rapidite', label: { fr: 'Rapidité', en: 'Speed' }, prompt: { fr: 'rapidité de mise en œuvre', en: 'speed of delivery' } },
  { value: 'originalite', label: { fr: 'Originalité', en: 'Originality' }, prompt: { fr: 'originalité', en: 'originality' } }
]

export default {
  id: 'cr-02',
  domain: 'creatif',
  kinds: ['imaginer'],
  icon: 'lightbulb',
  version: '1.0.0',
  slug: { fr: 'trouver-des-idees', en: 'generate-ideas' },
  title: { fr: 'Trouver des idées (brainstorming)', en: 'Generate ideas (brainstorming)' },
  summary: {
    fr: 'Des idées au-delà des évidences, grâce à des méthodes de créativité, puis notées et transformées en premiers pas.',
    en: 'Ideas beyond the obvious, using creativity methods, then scored and turned into first steps.'
  },

  roles: ['facilitateur', 'strategiste-marque', 'concepteur'],
  defaultRole: 'facilitateur',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['LISTE', 'TABLEAU'],
  defaults: { MODE: 'CREATIF', FORMAT: 'LISTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: null },

  fields: [
    F.textarea('QUESTION_IDEES', { fr: 'Votre question', en: 'Your question' }, {
      required: true,
      promptLabel: { fr: 'Question', en: 'Question' },
      help: { fr: 'Formulée en « Comment pourrions-nous… ? »', en: 'Phrased as "How might we…?"' },
      placeholder: { fr: 'Ex. : Comment pourrions-nous faire revenir nos clients en magasin le samedi ?', en: 'E.g. How might we bring our customers back to the shop on Saturdays?' }
    }),
    F.textarea('CONTRAINTES_IDEES', { fr: 'Contexte et contraintes', en: 'Context and constraints' }, {
      placeholder: { fr: 'Ex. : budget de 5 000 €, à lancer avant l\'été, équipe de 3 personnes', en: 'E.g. €5,000 budget, launch before summer, team of 3' }
    }),
    F.textarea('DEJA_ESSAYE', { fr: 'Déjà essayé ou écarté', en: 'Already tried or ruled out' }, {
      help: { fr: 'Pour ne pas recevoir les idées évidentes.', en: 'So you do not get the obvious ideas.' }
    }),
    F.multichoice('METHODES', { fr: 'Méthodes', en: 'Methods' }, METHODES, {
      help: { fr: 'Facultatif : sans choix, l\'IA choisit les plus adaptées.', en: 'Optional: with none, the AI picks the best suited.' }
    }),
    F.slider('NB_IDEES', { fr: 'Nombre d\'idées', en: 'Number of ideas' }, { min: 10, max: 40, default: 20 }),
    F.multichoice('CRITERES_IDEES', { fr: 'Critères pour les évaluer', en: 'Criteria to score them' }, CRITERES, {
      default: ['impact', 'faisabilite'],
      required: true
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : aller au-delà des idées évidentes, puis aider à choisir celles qui valent la peine d\'être testées.',
      en: 'Your mission: go beyond the obvious ideas, then help choose the ones worth testing.'
    },
    context: [
      { fr: 'Je cherche des idées pour répondre à la question décrite dans <question>.', en: 'I am looking for ideas to answer the question described in <question>.' }
    ],
    data: [
      { tag: { fr: 'question', en: 'question' }, items: ['QUESTION_IDEES', 'CONTRAINTES_IDEES', 'DEJA_ESSAYE'] }
    ],
    task: [
      { fr: '1. Reformule la question si elle peut être plus ouverte ou plus précise, et garde la meilleure version.', en: '1. Rephrase the question if it can be more open or more precise, and keep the best version.' },
      {
        fr: '2. Produis {{NB_IDEES}} idées avec ces méthodes : {{METHODES}}. Groupe-les par méthode.',
        en: '2. Produce {{NB_IDEES}} ideas using these methods: {{METHODES}}. Group them by method.',
        when: filled('METHODES')
      },
      {
        fr: '2. Produis {{NB_IDEES}} idées en choisissant 3 méthodes de créativité adaptées à la question (SCAMPER, inversion, analogies…). Groupe-les par méthode.',
        en: '2. Produce {{NB_IDEES}} ideas using 3 creativity methods suited to the question (SCAMPER, reverse thinking, analogies…). Group them by method.',
        when: missing('METHODES')
      },
      { fr: '3. Écarte les idées déjà essayées ou écartées, et leurs variantes.', en: '3. Drop ideas already tried or ruled out, and their variants.', when: filled('DEJA_ESSAYE') },
      {
        fr: '4. Note les 5 idées les plus prometteuses de 1 à 5 sur chaque critère : {{CRITERES_IDEES}}, avec une justification d\'une ligne.',
        en: '4. Score the 5 most promising ideas from 1 to 5 on each criterion: {{CRITERES_IDEES}}, with a one-line justification.'
      },
      {
        fr: '5. Pour les 3 meilleures, propose un premier pas concret, faisable dans la semaine, et la façon de savoir si l\'idée marche.',
        en: '5. For the top 3, suggest a concrete first step doable within a week, and how to tell whether the idea works.'
      }
    ],
    mode: [
      {
        fr: '- Idées réalistes dans les contraintes données, créativité mesurée (audace {{AUDACE}}/5).',
        en: '- Realistic ideas within the given constraints, measured creativity (boldness {{AUDACE}}/5).',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Explore largement avec une audace de {{AUDACE}}/5 (1 = sûr, 5 = disruptif) : les idées surprenantes sont bienvenues, l\'évaluation fera le tri.',
        en: '- Explore widely with boldness {{AUDACE}}/5 (1 = safe, 5 = disruptive): surprising ideas are welcome, the scoring will sort them.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: 'Les idées en listes, une par ligne : un titre court en gras, puis l\'idée en une phrase.', en: 'Ideas as lists, one per line: a short bold title, then the idea in one sentence.', when: formatIs('LISTE') },
      { fr: 'Les idées en tableau : | Méthode | Idée | Description en une phrase |', en: 'Ideas as a table: | Method | Idea | One-sentence description |', when: formatIs('TABLEAU') },
      { fr: 'Puis la grille de notation en tableau, et les premiers pas.', en: 'Then the scoring grid as a table, and the first steps.' }
    ],
    constraints: [
      { fr: '- Pas de doublons déguisés : chaque idée doit être réellement différente des autres.', en: '- No disguised duplicates: every idea must be genuinely different from the others.' },
      { fr: '- Les contraintes du contexte s\'appliquent à l\'évaluation, pas à la production d\'idées.', en: '- The context constraints apply to scoring, not to generating ideas.', when: filled('CONTRAINTES_IDEES') }
    ],
    quality: [
      { fr: '- [ ] Le nombre d\'idées demandé est atteint.', en: '- [ ] The requested number of ideas is reached.' },
      { fr: '- [ ] Au moins un quart des idées sortent clairement de l\'évidence.', en: '- [ ] At least a quarter of the ideas are clearly non-obvious.' },
      { fr: '- [ ] Chaque note est justifiée.', en: '- [ ] Every score is justified.' }
    ]
  }
}

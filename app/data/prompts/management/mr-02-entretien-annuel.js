/**
 * MR-02 — Préparer un entretien annuel ou professionnel, côté manager ou collaborateur.
 */
import { F } from '../fields.js'
import { ANONYMISE_NOTE, legalRule, MGMT, respectRule } from './fields.js'
import { all, filled, is, modeIs } from '../helpers.js'

const TYPES = [
  {
    value: 'annuel',
    label: { fr: 'Entretien annuel d\'évaluation', en: 'Annual performance review' },
    hint: { fr: 'Bilan de l\'année, objectifs', en: 'Year in review, objectives' },
    prompt: { fr: 'un entretien annuel d\'évaluation', en: 'an annual performance review' }
  },
  {
    value: 'professionnel',
    label: { fr: 'Entretien professionnel', en: 'Career development review' },
    hint: { fr: 'Parcours, formation, évolution (tous les 2 ans en France)', en: 'Career path, training, development (every 2 years in France)' },
    prompt: { fr: 'un entretien professionnel (parcours, formation, évolution)', en: 'a career development review (career path, training, development)' }
  }
]

const COTES = [
  { value: 'manager', label: { fr: 'Manager', en: 'Manager' }, prompt: { fr: 'le manager', en: 'the manager' } },
  { value: 'collaborateur', label: { fr: 'Collaborateur', en: 'Employee' }, prompt: { fr: 'le collaborateur', en: 'the employee' } }
]

const manager = is('COTE', 'manager')
const collaborateur = is('COTE', 'collaborateur')
const annuel = is('TYPE_ENTRETIEN_MR', 'annuel')
const pro = is('TYPE_ENTRETIEN_MR', 'professionnel')

export default {
  id: 'mr-02',
  domain: 'management',
  kinds: ['organiser'],
  icon: 'clipboard-check',
  version: '1.0.0',
  slug: { fr: 'preparer-un-entretien-annuel', en: 'prepare-an-annual-review' },
  title: { fr: 'Préparer un entretien annuel ou professionnel', en: 'Prepare an annual or career review' },
  summary: {
    fr: 'Côté manager ou collaborateur : bilan factuel, points à améliorer bien formulés, objectifs SMART et sujets sensibles préparés.',
    en: 'Manager or employee side: a factual review, well-phrased areas to improve, SMART objectives and sensitive topics prepared.'
  },

  roles: ['manager', 'responsable-rh', 'coach-management'],
  defaultRole: 'manager',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'TYPE_ENTRETIEN_MR', { fr: 'Type d\'entretien', en: 'Review type' }, TYPES),
    F.choice('segmented', 'COTE', { fr: 'Vous êtes', en: 'You are' }, COTES),
    MGMT.poste(),
    MGMT.taille(),
    F.repeater('OBJECTIFS_ANNEE', { fr: 'Objectifs de l\'année et résultats', en: 'This year\'s objectives and results' }, [
      F.text('objectif', { fr: 'Objectif', en: 'Objective' }, { required: true }),
      F.text('resultat', { fr: 'Résultat', en: 'Result' }),
      F.text('commentaire', { fr: 'Commentaire', en: 'Comment' })
    ], {
      showIf: annuel,
      max: 10,
      itemLabel: { fr: 'Objectif', en: 'Objective' },
      addLabel: { fr: 'Ajouter un objectif', en: 'Add an objective' }
    }),
    F.textarea('POINTS_FORTS', { fr: 'Points forts', en: 'Strengths' }, { help: ANONYMISE_NOTE }),
    F.textarea('POINTS_AMELIORER', { fr: 'Points à améliorer', en: 'Areas to improve' }),
    F.textarea('SOUHAITS', { fr: 'Souhaits d\'évolution et de formation', en: 'Development and training wishes' }, { showIf: v => pro(v) || collaborateur(v) }),
    F.textarea('SUJETS_SENSIBLES', { fr: 'Sujets sensibles', en: 'Sensitive topics' }, {
      help: { fr: 'Désaccord, demande d\'augmentation, charge de travail…', en: 'Disagreement, pay rise request, workload…' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : préparer un entretien juste et utile, fondé sur des faits, qui se termine par des engagements clairs des deux côtés.',
      en: 'Your mission: prepare a fair, useful review based on facts, ending with clear commitments on both sides.'
    },
    context: [{ fr: 'Je prépare {{TYPE_ENTRETIEN_MR}} ; je suis {{COTE}}. Poste : {{POSTE_MR}}.', en: 'I am preparing {{TYPE_ENTRETIEN_MR}}; I am {{COTE}}. Role: {{POSTE_MR}}.' }],
    data: [
      { tag: { fr: 'contexte', en: 'context' }, items: ['TAILLE_ENTREPRISE'] },
      {
        tag: { fr: 'objectifs', en: 'objectives' },
        items: [{
          key: 'OBJECTIFS_ANNEE',
          render: (rows, v, locale) => rows.filter(r => r.objectif?.trim()).map(r => {
            const parts = [r.resultat?.trim() && (locale === 'fr' ? `résultat : ${r.resultat.trim()}` : `result: ${r.resultat.trim()}`), r.commentaire?.trim()].filter(Boolean)
            return `- ${r.objectif.trim()}${parts.length ? ` (${parts.join(' ; ')})` : ''}`
          }).join('\n')
        }]
      },
      { tag: { fr: 'bilan', en: 'review' }, items: ['POINTS_FORTS', 'POINTS_AMELIORER', 'SOUHAITS', 'SUJETS_SENSIBLES'] }
    ],
    task: [
      { fr: '1. Propose la trame de l\'entretien, minutée, avec les questions ouvertes à poser à chaque étape.', en: '1. Propose the review outline, timed, with the open questions to ask at each stage.', when: manager },
      { fr: '2. Fais le bilan factuel, objectif par objectif : atteint, partiellement atteint, non atteint, avec les faits.', en: '2. Give a factual review, objective by objective: met, partly met, not met, with the facts.', when: all(manager, annuel) },
      { fr: '3. Formule les points à améliorer de façon factuelle et constructive, chacun avec une piste concrète.', en: '3. Phrase the areas to improve factually and constructively, each with a concrete way forward.', when: manager },
      { fr: '4. Propose 3 objectifs SMART pour l\'année à venir.', en: '4. Suggest 3 SMART objectives for the coming year.', when: all(manager, annuel) },
      { fr: '4. Prépare la discussion sur le parcours, les compétences à développer, les formations possibles et l\'évolution souhaitée.', en: '4. Prepare the discussion on career path, skills to develop, possible training and desired progression.', when: all(manager, pro) },
      { fr: '1. Rédige mon auto-évaluation, objectif par objectif, avec les faits qui la justifient.', en: '1. Write my self-assessment, objective by objective, with the facts that support it.', when: all(collaborateur, annuel) },
      { fr: '2. Mets en valeur mes 3 principales réalisations, chiffrées si possible.', en: '2. Highlight my 3 main achievements, quantified where possible.', when: collaborateur },
      { fr: '3. Prépare mes demandes (formation, évolution, conditions) avec leurs arguments.', en: '3. Prepare my requests (training, progression, conditions) with their arguments.', when: collaborateur },
      { fr: '5. Prépare chaque sujet sensible : comment l\'aborder, la phrase d\'ouverture, la réponse aux réactions probables.', en: '5. Prepare each sensitive topic: how to raise it, the opening line, the response to likely reactions.', when: filled('SUJETS_SENSIBLES') }
    ],
    mode: [
      { fr: '- Uniquement les faits fournis.', en: '- Only the facts provided.', when: modeIs('FACTUEL') },
      { fr: '- Appuie-toi sur les faits fournis ; tes suggestions sont étiquetées [SUGGESTION].', en: '- Build on the facts provided; your suggestions are labelled [SUGGESTION].', when: modeIs('MIXTE') }
    ],
    format: [{ fr: 'Une section par étape, avec des titres ; les phrases à dire entre guillemets.', en: 'One section per step, with headings; lines to say in quotation marks.' }],
    constraints: [
      respectRule,
      { fr: '- L\'entretien professionnel ne porte pas sur l\'évaluation des performances : rappelle-le si le contenu s\'en approche.', en: '- The career review is not about performance appraisal: say so if the content drifts towards it.', when: pro },
      { fr: '- Ne promets rien au nom de l\'entreprise (augmentation, promotion) : propose des formulations qui engagent à étudier la demande.', en: '- Promise nothing on the company\'s behalf (raise, promotion): suggest phrasing that commits to looking into the request.', when: manager },
      legalRule
    ],
    quality: [
      { fr: '- [ ] Chaque appréciation repose sur un fait.', en: '- [ ] Every judgement rests on a fact.' },
      { fr: '- [ ] Les objectifs proposés sont mesurables et datés.', en: '- [ ] The proposed objectives are measurable and dated.', when: all(manager, annuel) }
    ]
  }
}

/**
 * MR-03 — Préparer un retour difficile (recadrage, erreur, désaccord, comportement, performance) avec la méthode DESC.
 */
import { F } from '../fields.js'
import { ANONYMISE_NOTE, legalRule, respectRule } from './fields.js'
import { filled, is, modeIs } from '../helpers.js'

const TYPES = [
  ['recadrage', 'Recadrage', 'Setting boundaries'],
  ['erreur', 'Retour sur une erreur', 'Feedback on a mistake'],
  ['desaccord', 'Désaccord', 'Disagreement'],
  ['comportement', 'Comportement', 'Behaviour'],
  ['performance', 'Performance insuffisante', 'Underperformance']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const RELATIONS = [
  { value: 'collaborateur', label: { fr: 'Mon collaborateur', en: 'My direct report' }, prompt: { fr: 'un membre de mon équipe', en: 'a member of my team' } },
  { value: 'pair', label: { fr: 'Un pair', en: 'A peer' }, prompt: { fr: 'un collègue de même niveau', en: 'a peer colleague' } },
  { value: 'manager', label: { fr: 'Mon manager', en: 'My manager' }, prompt: { fr: 'mon manager', en: 'my manager' } }
]

export default {
  id: 'mr-03',
  domain: 'management',
  kinds: ['convaincre'],
  icon: 'message-square-warning',
  version: '1.0.0',
  slug: { fr: 'preparer-un-retour-difficile', en: 'prepare-difficult-feedback' },
  title: { fr: 'Préparer un retour difficile', en: 'Prepare difficult feedback' },
  summary: {
    fr: 'Recadrage, erreur, désaccord : une conversation préparée avec la méthode DESC, les réactions anticipées et le suivi écrit.',
    en: 'Setting boundaries, a mistake, a disagreement: a conversation prepared with the DESC method, reactions anticipated and written follow-up.'
  },

  roles: ['coach-management', 'manager', 'responsable-rh'],
  defaultRole: 'coach-management',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['direct', 'chaleureux', 'formel'] },

  fields: [
    F.choice('chips', 'TYPE_RETOUR', { fr: 'Type de retour', en: 'Feedback type' }, TYPES),
    F.choice('segmented', 'RELATION_MR', { fr: 'La personne est', en: 'The person is' }, RELATIONS),
    F.textarea('SITUATION_MR', { fr: 'La situation', en: 'The situation' }, {
      required: true,
      help: { fr: `Les faits observés, avec les dates et leur impact. ${ANONYMISE_NOTE.fr}`, en: `The facts observed, with dates and their impact. ${ANONYMISE_NOTE.en}` }
    }),
    F.text('OBJECTIF_RETOUR', { fr: 'Ce que vous voulez obtenir', en: 'What you want to achieve' }, {
      required: true,
      promptLabel: { fr: 'Ce que je veux obtenir', en: 'What I want to achieve' },
      placeholder: { fr: 'Ex. : que les rapports soient rendus le vendredi', en: 'E.g. reports handed in on Fridays' }
    }),
    F.text('ANTECEDENTS', { fr: 'Déjà abordé ?', en: 'Already raised?' }, {
      placeholder: { fr: 'Ex. : oui, à l\'oral il y a un mois, sans effet', en: 'E.g. yes, verbally a month ago, with no effect' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : m\'aider à mener cette conversation avec fermeté et respect, pour obtenir un changement concret sans abîmer la relation.',
      en: 'Your mission: help me hold this conversation firmly and respectfully, to get a concrete change without damaging the relationship.'
    },
    context: [{ fr: 'Je dois faire un retour difficile ({{TYPE_RETOUR}}) à {{RELATION_MR}}.', en: 'I need to give difficult feedback ({{TYPE_RETOUR}}) to {{RELATION_MR}}.' }],
    data: [{ tag: { fr: 'situation', en: 'situation' }, items: ['SITUATION_MR', 'OBJECTIF_RETOUR', 'ANTECEDENTS'] }],
    task: [
      { fr: '1. Prépare l\'échange avec la méthode DESC : Décrire les faits, Exprimer l\'impact, Solliciter une solution, Conclure par un engagement. Une ou deux phrases prêtes à dire pour chaque étape.', en: '1. Prepare the conversation with the DESC method: Describe the facts, Express the impact, Specify a solution, Conclude with a commitment. One or two lines ready to say for each step.' },
      { fr: '2. Rédige la phrase d\'ouverture.', en: '2. Write the opening line.' },
      { fr: '3. Anticipe les réactions probables (déni, colère, émotion, contre-attaque, promesse vague) et comment répondre à chacune.', en: '3. Anticipate likely reactions (denial, anger, emotion, counter-attack, vague promise) and how to respond to each.' },
      { fr: '4. Liste ce qu\'il ne faut surtout pas dire.', en: '4. List what must not be said.' },
      { fr: '5. Rédige le message de suivi écrit qui confirme ce qui a été convenu.', en: '5. Write the written follow-up message confirming what was agreed.' }
    ],
    mode: [
      { fr: '- Uniquement les faits fournis ; aucune supposition sur les intentions de la personne.', en: '- Only the facts provided; no assumption about the person\'s intentions.', when: modeIs('FACTUEL') },
      { fr: '- Faits fournis d\'abord ; une explication possible de son comportement est étiquetée [HYPOTHÈSE] et sert seulement à poser une question.', en: '- Facts provided first; any possible explanation of their behaviour is labelled [ASSUMPTION] and only used to ask a question.', when: modeIs('MIXTE') }
    ],
    format: [{ fr: 'Une section par étape ; les phrases à dire entre guillemets.', en: 'One section per step; lines to say in quotation marks.' }],
    constraints: [
      respectRule,
      { fr: '- Le sujet a déjà été abordé sans effet : prévois une étape plus formelle et ses conséquences, annoncées sans menace.', en: '- The matter was already raised with no effect: plan a more formal step and its consequences, stated without threats.', when: filled('ANTECEDENTS') },
      { fr: '- Retour à son manager : reste factuel et orienté solution, sans reproche personnel.', en: '- Feedback to my manager: stay factual and solution-focused, with no personal reproach.', when: is('RELATION_MR', 'manager') },
      legalRule
    ],
    quality: [
      { fr: '- [ ] Aucune phrase ne juge la personne.', en: '- [ ] No line judges the person.' },
      { fr: '- [ ] L\'échange se termine par un engagement précis et daté.', en: '- [ ] The conversation ends with a precise, dated commitment.' }
    ]
  }
}

/**
 * MR-06 — Évaluer des candidats : grille d'entretien structurée, ou comparaison à partir des notes.
 */
import { F } from '../fields.js'
import { ANONYMISE_NOTE, fairRule } from './fields.js'
import { is, modeIs } from '../helpers.js'

const MODES = [
  {
    value: 'grille',
    label: { fr: 'Grille d\'entretien', en: 'Interview scorecard' },
    hint: { fr: 'Questions, critères et notation', en: 'Questions, criteria and scoring' },
    prompt: { fr: 'construire une grille d\'entretien structurée', en: 'build a structured interview scorecard' }
  },
  {
    value: 'comparer',
    label: { fr: 'Comparer des candidats', en: 'Compare candidates' },
    hint: { fr: 'À partir de vos notes d\'entretien', en: 'From your interview notes' },
    prompt: { fr: 'comparer des candidats à partir de mes notes d\'entretien', en: 'compare candidates from my interview notes' }
  }
]

const grille = is('MODE_EVAL', 'grille')
const comparer = is('MODE_EVAL', 'comparer')

export default {
  id: 'mr-06',
  domain: 'management',
  kinds: ['analyser'],
  icon: 'user-search',
  version: '1.0.0',
  slug: { fr: 'evaluer-des-candidats', en: 'assess-candidates' },
  title: { fr: 'Évaluer des candidats', en: 'Assess candidates' },
  summary: {
    fr: 'Une grille d\'entretien structurée par compétence, ou une comparaison équitable des candidats à partir de vos notes.',
    en: 'A structured interview scorecard by skill, or a fair comparison of candidates from your notes.'
  },

  roles: ['recruteur', 'responsable-rh', 'manager'],
  defaultRole: 'recruteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'MODE_EVAL', { fr: 'Ce que vous voulez', en: 'What you want' }, MODES),
    F.text('POSTE_MR', { fr: 'Poste', en: 'Role' }, { required: true, placeholder: { fr: 'Ex. : chargé·e de clientèle', en: 'E.g. account manager' } }),
    F.tags('COMPETENCES_CLES', { fr: 'Compétences clés', en: 'Key skills' }, {
      required: true,
      help: { fr: '4 à 6 compétences liées au poste.', en: '4 to 6 job-related skills.' },
      placeholder: { fr: 'Ex. : écoute client, organisation, négociation', en: 'E.g. customer listening, organisation, negotiation' }
    }),
    F.repeater('CANDIDATS', { fr: 'Candidats', en: 'Candidates' }, [
      F.text('nom', { fr: 'Repère', en: 'Label' }, { required: true, placeholder: { fr: 'Ex. : Candidat A', en: 'E.g. Candidate A' } }),
      F.textarea('notes', { fr: 'Notes d\'entretien', en: 'Interview notes' }, { required: true })
    ], {
      showIf: comparer,
      required: true,
      min: 2,
      max: 6,
      initialItems: 2,
      itemLabel: { fr: 'Candidat', en: 'Candidate' },
      help: ANONYMISE_NOTE,
      addLabel: { fr: 'Ajouter un candidat', en: 'Add a candidate' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : rendre l\'évaluation des candidats structurée, équitable et fondée sur des preuves liées au poste.',
      en: 'Your mission: make candidate assessment structured, fair and based on job-related evidence.'
    },
    context: [{ fr: 'Pour le poste de {{POSTE_MR}}, je veux {{MODE_EVAL}}.', en: 'For the role of {{POSTE_MR}}, I want to {{MODE_EVAL}}.' }],
    data: [
      { tag: { fr: 'criteres', en: 'criteria' }, items: ['COMPETENCES_CLES'] },
      {
        tag: { fr: 'candidats', en: 'candidates' },
        items: [{
          key: 'CANDIDATS',
          render: rows => rows.filter(r => r.nom?.trim()).map(r => `## ${r.nom.trim()}\n${r.notes?.trim() || ''}`).join('\n\n')
        }]
      }
    ],
    task: [
      { fr: '1. Pour chaque compétence, propose 2 questions comportementales (« Racontez-moi une fois où… »).', en: '1. For each skill, suggest 2 behavioural questions ("Tell me about a time when…").', when: grille },
      { fr: '2. Pour chaque question, décris ce qu\'est une bonne réponse et une réponse faible.', en: '2. For each question, describe a strong answer and a weak one.', when: grille },
      { fr: '3. Propose une notation de 1 à 4 par compétence, avec la définition de chaque note.', en: '3. Propose a 1-to-4 score per skill, with a definition of each score.', when: grille },
      { fr: '1. Évalue chaque candidat sur chaque compétence, de 1 à 4, en citant la preuve tirée des notes.', en: '1. Score each candidate on each skill, from 1 to 4, quoting the evidence from the notes.', when: comparer },
      { fr: '2. Signale les compétences pour lesquelles les notes ne donnent pas assez de preuves.', en: '2. Flag the skills for which the notes give too little evidence.', when: comparer },
      { fr: '3. Résume les points forts et les risques de chaque candidat, et les questions à poser pour lever un doute.', en: '3. Summarise each candidate\'s strengths and risks, and the questions to ask to clear any doubt.', when: comparer }
    ],
    mode: [
      { fr: '- Uniquement les compétences et les notes fournies.', en: '- Only the skills and notes provided.', when: modeIs('FACTUEL') },
      { fr: '- Notes fournies d\'abord ; tes interprétations sont étiquetées [HYPOTHÈSE].', en: '- Notes provided first; your interpretations are labelled [ASSUMPTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'La grille ou la comparaison en tableau | Compétence | … | ; le reste en listes courtes.', en: 'The scorecard or comparison as a table | Skill | … |; the rest as short lists.', when: v => v.FORMAT === 'TABLEAU' },
      { fr: 'Un document rédigé, une section par compétence ou par candidat.', en: 'A written document, one section per skill or per candidate.', when: v => v.FORMAT === 'TEXTE' }
    ],
    constraints: [
      fairRule,
      { fr: '- N\'évalue que des compétences liées au poste ; ignore tout élément personnel présent dans les notes.', en: '- Only assess job-related skills; ignore any personal detail present in the notes.' },
      { fr: '- Ne désigne pas de « gagnant » : la décision revient au recruteur ; présente les éléments pour l\'éclairer.', en: '- Do not name a "winner": the decision is the recruiter\'s; present the evidence to inform it.', when: comparer }
    ],
    quality: [
      { fr: '- [ ] Chaque note est justifiée par une preuve tirée des notes.', en: '- [ ] Every score is justified by evidence from the notes.', when: comparer },
      { fr: '- [ ] Chaque question est liée à une compétence du poste.', en: '- [ ] Every question is tied to a job skill.', when: grille }
    ]
  }
}

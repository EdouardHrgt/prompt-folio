/**
 * CA-02 — Lettre de motivation : réponse à une offre, candidature spontanée ou mail court.
 */
import { F } from '../fields.js'
import { CAREER, noCliches, noInvention, nonDiscrimination } from './fields.js'
import { filled, is, isNot, modeIs } from '../helpers.js'

const TYPES = [
  {
    value: 'offre',
    label: { fr: 'Réponse à une offre', en: 'Reply to a job ad' },
    hint: { fr: 'La lettre répond aux attentes de l\'annonce', en: 'The letter answers what the ad asks for' },
    prompt: { fr: 'une lettre de motivation en réponse à l\'offre décrite dans <offre>', en: 'a cover letter replying to the job ad in <job_ad>' }
  },
  {
    value: 'spontanee',
    label: { fr: 'Candidature spontanée', en: 'Speculative application' },
    hint: { fr: 'Vous proposez votre aide sur un besoin probable', en: 'You offer help with a likely need' },
    prompt: { fr: 'une lettre de candidature spontanée', en: 'a speculative application letter' }
  },
  {
    value: 'mail',
    label: { fr: 'Mail de candidature court', en: 'Short application email' },
    hint: { fr: 'Quelques lignes, CV en pièce jointe', en: 'A few lines, CV attached' },
    prompt: { fr: 'un mail de candidature court, avec mon CV en pièce jointe', en: 'a short application email, with my CV attached' }
  }
]

const lettre = isNot('TYPE_LETTRE', 'mail')
const mail = is('TYPE_LETTRE', 'mail')

export default {
  id: 'ca-02',
  domain: 'carriere',
  kinds: ['rediger', 'convaincre'],
  icon: 'file-pen-line',
  version: '1.0.0',
  slug: { fr: 'lettre-de-motivation', en: 'cover-letter' },
  title: { fr: 'Écrire une lettre de motivation', en: 'Write a cover letter' },
  summary: {
    fr: 'Réponse à une offre, candidature spontanée ou mail court : une lettre qui parle de l\'entreprise et prouve ce que vous apportez.',
    en: 'Reply to an ad, speculative application or short email: a letter about the company that proves what you bring.'
  },

  roles: ['recruteur', 'coach-carriere'],
  defaultRole: 'recruteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: true, tons: ['formel', 'direct', 'chaleureux', 'enthousiaste'] },

  fields: [
    F.choice('cards', 'TYPE_LETTRE', { fr: 'Type de candidature', en: 'Type of application' }, TYPES),
    CAREER.poste(),
    F.textarea('ENTREPRISE_CA', { fr: 'L\'entreprise', en: 'The company' }, {
      required: true,
      help: { fr: 'Son nom et ce que vous en savez : activité, valeurs, actualité, projets.', en: 'Its name and what you know about it: business, values, news, projects.' },
      placeholder: { fr: 'Ex. : Atelier Lumen, studio de design de 40 personnes, vient d\'ouvrir un bureau à Lyon…', en: 'E.g. Atelier Lumen, 40-person design studio, just opened an office in Lyon…' }
    }),
    F.textarea('POURQUOI', { fr: 'Pourquoi cette entreprise', en: 'Why this company' }, {
      promptLabel: { fr: 'Pourquoi elle m\'attire', en: 'Why it attracts me' },
      help: { fr: 'Ce qui vous attire vraiment : un projet, une façon de travailler, un produit…', en: 'What genuinely attracts you: a project, a way of working, a product…' }
    }),
    F.repeater('REALISATIONS', { fr: 'Réalisations à mettre en avant', en: 'Achievements to highlight' }, [
      F.textarea('texte', { fr: 'Réalisation', en: 'Achievement' }, {
        required: true,
        placeholder: { fr: 'Ex. : refonte du site e-commerce, +25 % de conversion en 6 mois', en: 'E.g. e-commerce site redesign, +25% conversion in 6 months' }
      })
    ], {
      max: 3,
      initialItems: 1,
      itemLabel: { fr: 'Réalisation', en: 'Achievement' },
      help: { fr: '2 ou 3 suffisent, avec des chiffres si possible.', en: '2 or 3 are enough, with figures if possible.' },
      addLabel: { fr: 'Ajouter une réalisation', en: 'Add an achievement' }
    }),
    CAREER.parcours(),
    CAREER.offre({ showIf: is('TYPE_LETTRE', 'offre') })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire une candidature qui parle d\'abord de l\'entreprise et de ses besoins, puis prouve ce que j\'apporte, avec des faits.',
      en: 'Your mission: write an application that talks first about the company and its needs, then proves what I bring, with facts.'
    },
    context: [
      { fr: 'Je dois écrire {{TYPE_LETTRE}}, pour le poste de {{POSTE_VISE}}.', en: 'I need to write {{TYPE_LETTRE}}, for the role of {{POSTE_VISE}}.' }
    ],
    data: [
      { tag: { fr: 'entreprise', en: 'company' }, items: ['ENTREPRISE_CA', 'POURQUOI'] },
      {
        tag: { fr: 'moi', en: 'me' },
        items: [
          {
            key: 'REALISATIONS',
            render: (items, v, locale) => {
              const lines = items.map(i => i.texte?.trim()).filter(Boolean).map(t => `- ${t}`)
              return lines.length ? `${locale === 'fr' ? 'Réalisations :' : 'Achievements:'}\n${lines.join('\n')}` : ''
            }
          },
          'PARCOURS'
        ]
      },
      { tag: { fr: 'offre', en: 'job_ad' }, items: [{ key: 'OFFRE_EMPLOI', render: text => text.trim() }] }
    ],
    task: [
      { fr: '1. Propose 2 accroches différentes pour la première phrase, qui parlent de l\'entreprise et pas de moi.', en: '1. Suggest 2 different openings for the first sentence, about the company rather than me.' },
      {
        fr: '2. Écris la lettre en 3 temps : vous (ce que je sais de l\'entreprise et de ses enjeux), moi (mes réalisations reliées à ces enjeux), nous (ce que j\'apporterai et la proposition d\'un échange).',
        en: '2. Write the letter in 3 parts: you (what I know of the company and its challenges), me (my achievements linked to those challenges), us (what I will bring and a proposal to meet).',
        when: lettre
      },
      {
        fr: '2. Écris le mail : une accroche, mes 2 réalisations les plus utiles pour ce poste, la demande d\'un échange, la mention du CV en pièce jointe. 120 mots au maximum.',
        en: '2. Write the email: an opening, my 2 most relevant achievements for this role, a request to meet, a mention of the attached CV. 120 words at most.',
        when: mail
      },
      { fr: '3. Propose 2 objets de mail.', en: '3. Suggest 2 email subject lines.' }
    ],
    mode: [
      { fr: '- Uniquement ce que j\'ai fourni sur l\'entreprise et sur moi.', en: '- Only what I provided about the company and myself.', when: modeIs('FACTUEL') },
      {
        fr: '- Appuie-toi sur ce que j\'ai fourni ; ce que tu supposes de l\'entreprise est étiqueté [HYPOTHÈSE], pour que je le vérifie avant d\'envoyer.',
        en: '- Build on what I provided; anything you assume about the company is labelled [ASSUMPTION], so I can check it before sending.',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Les accroches, puis la lettre complète prête à copier, puis les objets de mail.', en: 'The openings, then the complete letter ready to copy, then the subject lines.', when: lettre },
      { fr: 'Les accroches, puis le mail complet prêt à copier, puis les objets.', en: 'The openings, then the complete email ready to copy, then the subject lines.', when: mail }
    ],
    constraints: [
      noInvention,
      noCliches,
      nonDiscrimination,
      {
        fr: '- Candidature spontanée : déduis un besoin probable de l\'entreprise à partir de ce que je sais d\'elle, étiqueté [HYPOTHÈSE], et construis la lettre autour.',
        en: '- Speculative application: infer a likely need of the company from what I know about it, labelled [ASSUMPTION], and build the letter around it.',
        when: is('TYPE_LETTRE', 'spontanee')
      },
      { fr: '- Relie chaque réalisation à une attente de l\'offre.', en: '- Link each achievement to a requirement of the ad.', when: filled('OFFRE_EMPLOI') },
      { fr: '- Une page au maximum, en paragraphes courts.', en: '- One page at most, in short paragraphs.', when: lettre }
    ],
    quality: [
      { fr: '- [ ] La première phrase parle de l\'entreprise, pas de moi.', en: '- [ ] The first sentence is about the company, not me.' },
      { fr: '- [ ] Chaque qualité citée est prouvée par un fait.', en: '- [ ] Every quality mentioned is backed by a fact.' },
      { fr: '- [ ] Rien n\'est inventé sur l\'entreprise ni sur moi.', en: '- [ ] Nothing is invented about the company or me.' }
    ]
  }
}

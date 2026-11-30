/**
 * EV-04 — Communication de l'événement : save the date, invitation, relance, rappel, remerciement…
 * Chaque message coché ajoute sa règle de rédaction.
 */
import { F } from '../fields.js'
import { eventFields } from './fields.js'
import { all, filled, has, is, modeIs } from '../helpers.js'

const MESSAGES = [
  {
    value: 'save-the-date',
    label: { fr: 'Save the date', en: 'Save the date' },
    prompt: { fr: 'save the date', en: 'save the date' },
    rule: { fr: '- Save the date (J-60 à J-45) : court, juste la date, le lieu et l\'envie de bloquer son agenda.', en: '- Save the date (D-60 to D-45): short, just the date, venue and a reason to block the diary.' }
  },
  {
    value: 'invitation',
    label: { fr: 'Invitation', en: 'Invitation' },
    prompt: { fr: 'invitation', en: 'invitation' },
    rule: { fr: '- Invitation (J-30) : tout ce qu\'il faut pour décider de venir, avec le lien d\'inscription bien visible.', en: '- Invitation (D-30): everything needed to decide to come, with the sign-up link clearly visible.' }
  },
  {
    value: 'relance',
    label: { fr: 'Relance', en: 'Reminder to register' },
    prompt: { fr: 'relance', en: 'reminder to register' },
    rule: { fr: '- Relance (J-15) : un argument nouveau, la date limite d\'inscription, sans culpabiliser.', en: '- Reminder (D-15): a new argument, the registration deadline, no guilt-tripping.' }
  },
  {
    value: 'rappel',
    label: { fr: 'Rappel de la veille', en: 'Day-before reminder' },
    prompt: { fr: 'rappel de la veille', en: 'day-before reminder' },
    rule: { fr: '- Rappel (J-1) : uniquement les infos pratiques (heure, adresse, accès, ce qu\'il faut apporter).', en: '- Reminder (D-1): practical details only (time, address, access, what to bring).' }
  },
  {
    value: 'programme',
    label: { fr: 'Programme', en: 'Programme' },
    prompt: { fr: 'programme', en: 'programme' },
    rule: { fr: '- Programme (J-7) : horaires et temps forts, lisibles en 30 secondes.', en: '- Programme (D-7): times and highlights, readable in 30 seconds.' }
  },
  {
    value: 'remerciement',
    label: { fr: 'Remerciement', en: 'Thank-you' },
    prompt: { fr: 'remerciement', en: 'thank-you' },
    rule: { fr: '- Remerciement (J+1 ou J+2) : merci, un moment marquant, les ressources promises et le lien vers le questionnaire de satisfaction.', en: '- Thank-you (D+1 or D+2): thanks, a memorable moment, promised resources and the satisfaction survey link.' }
  },
  {
    value: 'post',
    label: { fr: 'Post réseaux sociaux', en: 'Social media post' },
    prompt: { fr: 'post pour les réseaux sociaux', en: 'social media post' },
    rule: { fr: '- Post : une accroche, l\'essentiel en 3 lignes, un appel à l\'action, 3 hashtags au plus.', en: '- Post: a hook, the essentials in 3 lines, a call to action, 3 hashtags at most.' }
  }
]

const CANAUX = [
  { value: 'email', label: { fr: 'Email', en: 'Email' }, prompt: { fr: 'par email', en: 'by email' } },
  { value: 'reseaux', label: { fr: 'Réseaux sociaux', en: 'Social media' }, prompt: { fr: 'sur les réseaux sociaux', en: 'on social media' } },
  { value: 'intranet', label: { fr: 'Intranet', en: 'Intranet' }, prompt: { fr: 'sur l\'intranet', en: 'on the intranet' } }
]

const KEYS = ['TYPE_EVENT', 'DATE_EVENT', 'LIEU', 'PUBLIC_EVENT', 'OBJECTIF_EVENT']
const externe = v => ['clients', 'partenaires', 'grand-public'].some(p => (v.PUBLIC_EVENT || []).includes(p))

export default {
  id: 'ev-04',
  domain: 'evenementiel',
  kinds: ['rediger'],
  icon: 'megaphone',
  version: '1.0.0',
  slug: { fr: 'communication-evenement', en: 'event-communications' },
  title: { fr: 'Préparer la communication de l\'événement', en: 'Prepare event communications' },
  summary: {
    fr: 'Save the date, invitation, relance, rappel, remerciement… chaque message à sa date, avec son objet et son texte.',
    en: 'Save the date, invitation, reminder, thank-you… each message on its date, with subject line and text.'
  },

  roles: ['charge-com-evenement', 'chef-projet-evenementiel'],
  defaultRole: 'charge-com-evenement',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['chaleureux', 'formel', 'enthousiaste'] },

  fields: [
    F.multichoice('MESSAGES', { fr: 'Messages à préparer', en: 'Messages to prepare' }, MESSAGES, {
      required: true,
      default: ['invitation', 'relance', 'rappel']
    }),
    F.choice('chips', 'CANAL_EVENT', { fr: 'Canal principal', en: 'Main channel' }, CANAUX),
    ...eventFields(KEYS, { required: ['OBJECTIF_EVENT'] }),
    F.textarea('INFOS_PRATIQUES', { fr: 'Infos pratiques', en: 'Practical details' }, {
      placeholder: { fr: 'Ex. : 12 rue des Lilas, métro Bellecour, parking payant, tenue décontractée', en: 'E.g. 12 Lilac St, Central station, paid parking, casual dress' }
    }),
    F.text('LIEN_INSCRIPTION', { fr: 'Lien d\'inscription', en: 'Sign-up link' }),
    F.date('DATE_LIMITE', { fr: 'Date limite d\'inscription', en: 'Registration deadline' }),
    F.text('SIGNATAIRE', { fr: 'Signataire', en: 'Signed by' }, {
      placeholder: { fr: 'Ex. : Claire Dubois, directrice générale', en: 'E.g. Claire Dubois, CEO' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : donner envie de venir, puis accompagner les participants jusqu\'à l\'événement et au-delà, sans les inonder de messages.',
      en: 'Your mission: make people want to come, then guide attendees to the event and beyond, without flooding them with messages.'
    },
    context: [
      {
        fr: 'Je dois préparer la communication {{CANAL_EVENT}} de l\'événement décrit dans <evenement> : {{MESSAGES}}.',
        en: 'I need to prepare the communications {{CANAL_EVENT}} for the event described in <event>: {{MESSAGES}}.'
      }
    ],
    data: [
      { tag: { fr: 'evenement', en: 'event' }, items: [...KEYS, 'INFOS_PRATIQUES', 'LIEN_INSCRIPTION', 'DATE_LIMITE', 'SIGNATAIRE'] }
    ],
    task: [
      {
        fr: '1. Établis le calendrier d\'envoi des messages demandés, en J-X, avec la date réelle de chacun à partir de la date de l\'événement.',
        en: '1. Set the sending schedule for the requested messages, as D-X, with the actual date of each based on the event date.',
        when: filled('DATE_EVENT')
      },
      {
        fr: '1. Établis le calendrier d\'envoi des messages demandés, en J-X.',
        en: '1. Set the sending schedule for the requested messages, as D-X.',
        when: v => !filled('DATE_EVENT')(v)
      },
      {
        fr: '2. Rédige chaque message : un objet de 8 mots au maximum (pour un email), le texte, un seul appel à l\'action.',
        en: '2. Write each message: a subject line of 8 words at most (for an email), the text, a single call to action.'
      },
      { fr: '3. Signe les messages au nom du signataire indiqué.', en: '3. Sign the messages on behalf of the stated signatory.', when: filled('SIGNATAIRE') }
    ],
    mode: [
      {
        fr: '- N\'utilise que les informations fournies : une information manquante (adresse, horaire, lien) s\'écrit [À COMPLÉTER].',
        en: '- Only use the information provided: missing information (address, time, link) is written [TO COMPLETE].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Faits issus des données, formulations libres. Une information manquante (adresse, horaire, lien) s\'écrit [À COMPLÉTER], jamais inventée.',
        en: '- Facts from the data, free wording. Missing information (address, time, link) is written [TO COMPLETE], never invented.',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Le calendrier d\'envoi en tableau | Message | Date | Canal |, puis chaque message prêt à copier.', en: 'The schedule as a table | Message | Date | Channel |, then each message ready to copy.' }
    ],
    constraints: [
      ...MESSAGES.map(m => ({ ...m.rule, when: has('MESSAGES', m.value) })),
      { fr: '- Chaque email adressé à des contacts externes se termine par une ligne permettant de ne plus recevoir de messages.', en: '- Every email to external contacts ends with a line allowing them to opt out.', when: all(is('CANAL_EVENT', 'email'), externe) }
    ],
    quality: [
      { fr: '- [ ] Chaque message demandé est rédigé, avec sa date d\'envoi.', en: '- [ ] Every requested message is written, with its sending date.' },
      { fr: '- [ ] Aucune information pratique n\'a été inventée.', en: '- [ ] No practical detail has been invented.' }
    ]
  }
}

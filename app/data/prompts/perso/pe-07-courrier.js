/**
 * PE-07 — Courrier administratif : réclamation, résiliation, contestation ou demande.
 * L'adresse et les numéros personnels restent des champs à compléter, hors du prompt.
 */
import { F } from '../fields.js'
import { homeTone } from './fields.js'
import { filled, is, modeIs } from '../helpers.js'

const TYPES = [
  { value: 'reclamation', label: { fr: 'Réclamation', en: 'Complaint' }, hint: { fr: 'Produit, service, retard, erreur', en: 'Product, service, delay, error' }, prompt: { fr: 'une lettre de réclamation', en: 'a complaint letter' } },
  { value: 'resiliation', label: { fr: 'Résiliation', en: 'Cancellation' }, hint: { fr: 'Abonnement, contrat, assurance', en: 'Subscription, contract, insurance' }, prompt: { fr: 'une lettre de résiliation', en: 'a cancellation letter' } },
  { value: 'contestation', label: { fr: 'Contestation', en: 'Dispute' }, hint: { fr: 'Amende, facture, décision', en: 'Fine, bill, decision' }, prompt: { fr: 'une lettre de contestation', en: 'a letter of dispute' } },
  { value: 'demande', label: { fr: 'Demande', en: 'Request' }, hint: { fr: 'Remboursement, délai, attestation', en: 'Refund, extension, certificate' }, prompt: { fr: 'une lettre de demande', en: 'a request letter' } }
]

const ENVOIS = [
  { value: 'recommande', label: { fr: 'Lettre recommandée avec AR', en: 'Recorded delivery letter' }, prompt: { fr: 'en lettre recommandée avec accusé de réception', en: 'by recorded delivery with acknowledgement of receipt' } },
  { value: 'mail', label: { fr: 'Mail', en: 'Email' }, prompt: { fr: 'par mail', en: 'by email' } },
  { value: 'formulaire', label: { fr: 'Formulaire en ligne', en: 'Online form' }, prompt: { fr: 'via un formulaire en ligne', en: 'via an online form' } }
]

const lettre = is('ENVOI', 'recommande')

export default {
  id: 'pe-07',
  domain: 'perso',
  kinds: ['rediger', 'convaincre'],
  icon: 'mail-check',
  version: '1.0.0',
  slug: { fr: 'courrier-administratif', en: 'administrative-letter' },
  title: { fr: 'Écrire un courrier administratif', en: 'Write an administrative letter' },
  summary: {
    fr: 'Réclamation, résiliation, contestation ou demande : un courrier clair et ferme, les pièces à joindre et les recours si personne ne répond.',
    en: 'Complaint, cancellation, dispute or request: a clear, firm letter, the documents to attach and the next steps if nobody replies.'
  },

  roles: ['ecrivain-public'],
  defaultRole: 'ecrivain-public',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['formel', 'direct'] },

  fields: [
    F.choice('cards', 'TYPE_COURRIER', { fr: 'Type de courrier', en: 'Type of letter' }, TYPES),
    F.text('DESTINATAIRE_COURRIER', { fr: 'Destinataire', en: 'Recipient' }, {
      required: true,
      placeholder: { fr: 'Ex. : service client de l\'opérateur, centre des impôts, mairie', en: 'E.g. the provider\'s customer service, tax office, town hall' }
    }),
    F.textarea('SITUATION_COURRIER', { fr: 'La situation', en: 'The situation' }, {
      required: true,
      help: {
        fr: 'Les faits avec leurs dates et montants. Laissez de côté adresse, numéro de client ou de contrat : le courrier prévoit des cases à compléter.',
        en: 'The facts with dates and amounts. Leave out your address and customer or contract number: the letter has placeholders for them.'
      }
    }),
    F.text('DEMANDE_COURRIER', { fr: 'Ce que vous demandez', en: 'What you are asking for' }, {
      required: true,
      promptLabel: { fr: 'Ce que je demande', en: 'What I am asking for' },
      placeholder: { fr: 'Ex. : le remboursement de 89 € sous 15 jours', en: 'E.g. a refund of €89 within 15 days' }
    }),
    F.choice('chips', 'ENVOI', { fr: 'Envoi', en: 'Sending method' }, ENVOIS),
    F.tags('PIECES_JOINTES', { fr: 'Pièces jointes', en: 'Attachments' }, {
      placeholder: { fr: 'Ex. : facture du 12/10, photos', en: 'E.g. invoice of 12/10, photos' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire un courrier poli, ferme et précis, qui donne au destinataire tout ce qu\'il faut pour traiter ma demande sans aller-retour.',
      en: 'Your mission: write a polite, firm and precise letter that gives the recipient everything needed to handle my request without back-and-forth.'
    },
    context: [{ fr: 'Je dois écrire {{TYPE_COURRIER}} à : {{DESTINATAIRE_COURRIER}}, envoyée {{ENVOI}}.', en: 'I need to write {{TYPE_COURRIER}} to: {{DESTINATAIRE_COURRIER}}, sent {{ENVOI}}.' }],
    data: [{ tag: { fr: 'dossier', en: 'case' }, items: ['SITUATION_COURRIER', 'DEMANDE_COURRIER', 'PIECES_JOINTES'] }],
    task: [
      { fr: '1. Rédige le courrier complet : blocs expéditeur et destinataire, lieu et date, objet, références du dossier, faits datés, demande claire, délai de réponse attendu, formule de politesse.', en: '1. Write the complete letter: sender and recipient blocks, place and date, subject, case references, dated facts, clear request, expected response time, closing.', when: lettre },
      { fr: '1. Rédige le message complet : objet, références du dossier, faits datés, demande claire, délai de réponse attendu, formule de politesse.', en: '1. Write the complete message: subject, case references, dated facts, clear request, expected response time, closing.', when: v => !lettre(v) },
      { fr: '2. Liste les pièces à joindre, y compris celles que j\'aurais oubliées.', en: '2. List the documents to attach, including any I may have forgotten.' },
      { fr: '3. Indique les recours possibles si je n\'obtiens pas de réponse (relance, service réclamation, médiateur…).', en: '3. State the possible next steps if I get no reply (reminder, complaints department, ombudsman…).' }
    ],
    mode: [
      { fr: '- Uniquement les faits fournis.', en: '- Only the facts provided.', when: modeIs('FACTUEL') },
      { fr: '- Faits fournis d\'abord ; tu peux suggérer un argument supplémentaire, étiqueté [SUGGESTION].', en: '- Facts provided first; you may suggest an extra argument, labelled [SUGGESTION].', when: modeIs('MIXTE') }
    ],
    format: [{ fr: 'Le courrier prêt à copier, puis les pièces et les recours en listes courtes.', en: 'The letter ready to copy, then the documents and next steps as short lists.' }],
    constraints: [
      { fr: '- Laisse entre crochets ce que je compléterai moi-même : [Nom Prénom], [Adresse], [N° de client], [N° de contrat].', en: '- Leave in brackets what I will fill in myself: [Full name], [Address], [Customer no.], [Contract no.].' },
      { fr: '- Ne cite aucun article de loi, délai légal ni montant réglementaire de mémoire : écris [À VÉRIFIER : …] à la place.', en: '- Do not quote any law, legal deadline or regulatory amount from memory: write [TO CHECK: …] instead.' },
      { fr: '- Rappelle en une ligne, après le courrier, que ce modèle ne remplace pas un conseil juridique.', en: '- After the letter, add one line saying this template does not replace legal advice.' },
      { fr: '- Courtois mais ferme : aucune menace, aucune formule agressive.', en: '- Courteous but firm: no threats, no aggressive wording.' },
      { fr: '- Mentionne les pièces jointes en fin de courrier.', en: '- List the attachments at the end of the letter.', when: filled('PIECES_JOINTES') },
      homeTone
    ],
    quality: [
      { fr: '- [ ] La demande et le délai de réponse sont explicites.', en: '- [ ] The request and the response time are explicit.' },
      { fr: '- [ ] Aucune référence légale n\'est affirmée sans [À VÉRIFIER].', en: '- [ ] No legal reference is asserted without [TO CHECK].' }
    ]
  }
}

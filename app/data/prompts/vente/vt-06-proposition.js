/**
 * VT-06 — Proposition commerciale (après un rendez-vous) ou réponse à un appel d'offres.
 */
import { F } from '../fields.js'
import { SALES } from './fields.js'
import { filled, is, modeIs } from '../helpers.js'

const TYPES = [
  {
    value: 'proposition',
    label: { fr: 'Proposition commerciale', en: 'Sales proposal' },
    hint: { fr: 'Suite à un rendez-vous', en: 'After a meeting' },
    prompt: { fr: 'une proposition commerciale, suite à un rendez-vous', en: 'a sales proposal, following a meeting' }
  },
  {
    value: 'appel-offres',
    label: { fr: 'Réponse à un appel d\'offres', en: 'Tender response' },
    hint: { fr: 'Cahier des charges imposé', en: 'Set specifications' },
    prompt: { fr: 'une réponse à un appel d\'offres', en: 'a response to a call for tenders' }
  }
]

const ao = is('TYPE_PROPOSITION', 'appel-offres')

export default {
  id: 'vt-06',
  domain: 'vente',
  kinds: ['rediger', 'convaincre'],
  icon: 'file-signature',
  version: '1.0.0',
  slug: { fr: 'proposition-commerciale', en: 'sales-proposal' },
  title: { fr: 'Rédiger une proposition commerciale', en: 'Write a sales proposal' },
  summary: {
    fr: 'Proposition après un rendez-vous ou réponse à un appel d\'offres : le besoin du client, votre solution, le prix avec options et les prochaines étapes.',
    en: 'A proposal after a meeting or a tender response: the client\'s need, your solution, pricing with options and next steps.'
  },

  roles: ['avant-vente', 'business-developer', 'key-account-manager'],
  defaultRole: 'avant-vente',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: true, CITATIONS: false },
  response: { audace: false, public: false, longueur: true, tons: ['consultatif', 'formel', 'direct', 'premium'] },

  fields: [
    F.choice('cards', 'TYPE_PROPOSITION', { fr: 'Type', en: 'Type' }, TYPES),
    F.textarea('CLIENT_CONTEXTE', { fr: 'Le client et son besoin', en: 'The client and their need' }, {
      required: true,
      help: { fr: 'Qui il est, son besoin, ce qui a été dit en rendez-vous (ses mots si possible).', en: 'Who they are, their need, what was said in the meeting (their words if possible).' }
    }),
    F.textarea('SOLUTION', { fr: 'Votre solution', en: 'Your solution' }, {
      required: true,
      promptLabel: { fr: 'Ma solution', en: 'My solution' },
      help: { fr: 'Ce que vous proposez et comment vous allez le faire.', en: 'What you propose and how you will do it.' }
    }),
    F.table('LIGNES_PRIX', { fr: 'Prix et options', en: 'Pricing and options' }, [
      F.text('prestation', { fr: 'Prestation', en: 'Item' }, { required: true }),
      F.text('quantite', { fr: 'Quantité', en: 'Quantity' }),
      F.text('prix', { fr: 'Prix', en: 'Price' }),
      F.toggle('option', { fr: 'Option', en: 'Optional' })
    ], {
      max: 15,
      addLabel: { fr: 'Ajouter une ligne', en: 'Add a line' }
    }),
    SALES.proofs(),
    F.textarea('CAHIER_CHARGES', { fr: 'Cahier des charges', en: 'Specifications' }, {
      showIf: ao,
      required: true,
      help: { fr: 'Collez les exigences et les critères de notation.', en: 'Paste the requirements and the scoring criteria.' }
    }),
    F.date('ECHEANCE_REPONSE', { fr: 'Date limite de réponse', en: 'Response deadline' }, { showIf: ao }),
    F.text('VALIDITE_OFFRE', { fr: 'Validité de l\'offre', en: 'Offer validity' }, { placeholder: { fr: 'Ex. : 60 jours', en: 'E.g. 60 days' } })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire une proposition centrée sur le client, où chaque élément de la solution répond à un de ses enjeux, avec un prix clair.',
      en: 'Your mission: write a client-centred proposal where every part of the solution answers one of their stakes, with clear pricing.'
    },
    context: [{ fr: 'Je dois rédiger {{TYPE_PROPOSITION}}.', en: 'I need to write {{TYPE_PROPOSITION}}.' }],
    data: [
      { tag: { fr: 'client', en: 'client' }, items: ['CLIENT_CONTEXTE'] },
      { tag: { fr: 'solution', en: 'solution' }, items: ['SOLUTION', 'VALIDITE_OFFRE'] },
      {
        tag: { fr: 'prix', en: 'pricing' },
        items: [{
          key: 'LIGNES_PRIX',
          render: (rows, v, locale) => rows.filter(r => r.prestation?.trim()).map(r => {
            const parts = [r.quantite?.trim() && `× ${r.quantite.trim()}`, r.prix?.trim()].filter(Boolean).join(' : ')
            return `- ${r.prestation.trim()}${parts ? ` ${parts}` : ''}${r.option ? (locale === 'fr' ? ' (option)' : ' (optional)') : ''}`
          }).join('\n')
        }]
      },
      { tag: { fr: 'preuves', en: 'proof' }, items: [{ key: 'PREUVES', render: SALES.renderProofs }] },
      { tag: { fr: 'cahier_des_charges', en: 'specifications' }, items: [{ key: 'CAHIER_CHARGES', render: t => t.trim() }, 'ECHEANCE_REPONSE'] }
    ],
    task: [
      { fr: '1. Reformule le contexte et le besoin avec les mots du client.', en: '1. Restate the context and need in the client\'s words.' },
      { fr: '2. Fais ressortir ses 3 enjeux principaux.', en: '2. Bring out their 3 main stakes.' },
      { fr: '3. Présente la solution point par point, chaque point relié à un enjeu et à un bénéfice concret.', en: '3. Present the solution point by point, each point tied to a stake and a concrete benefit.' },
      { fr: '4. Décris la méthode et le planning.', en: '4. Describe the method and schedule.' },
      { fr: '5. Présente le prix avec au moins 2 options (par exemple essentielle et complète), pour éviter un simple oui ou non.', en: '5. Present pricing with at least 2 options (e.g. essential and complete), to avoid a plain yes or no.' },
      { fr: '6. Termine par les prochaines étapes et la date de validité.', en: '6. End with the next steps and the validity date.' },
      { fr: '7. Ajoute un tableau de conformité : chaque exigence du cahier des charges, la réponse apportée et la section où elle se trouve.', en: '7. Add a compliance table: each requirement in the specifications, the answer given and the section where it is.', when: ao }
    ],
    mode: [
      { fr: '- Uniquement les informations fournies.', en: '- Only the information provided.', when: modeIs('FACTUEL') },
      { fr: '- Ce que tu supposes du client est étiqueté [HYPOTHÈSE], pour que je le vérifie.', en: '- Anything you assume about the client is labelled [ASSUMPTION], for me to check.', when: modeIs('MIXTE') }
    ],
    format: [{ fr: 'Un document titré, une section par partie, prêt à mettre en page ; le prix en tableau.', en: 'A titled document, one section per part, ready to lay out; pricing as a table.' }],
    constraints: [
      { fr: '- N\'invente aucun engagement, chiffre, délai ni référence client ; ce qui manque est signalé [À COMPLÉTER : …].', en: '- Do not invent any commitment, figure, deadline or client reference; anything missing is flagged [TO COMPLETE: …].' },
      { fr: '- Les prix sont repris exactement ; aucun total n\'est calculé sans que les montants le permettent.', en: '- Prices are used exactly; no total is calculated unless the amounts allow it.', when: filled('LIGNES_PRIX') },
      { fr: '- Signale chaque exigence du cahier des charges que la solution ne couvre pas.', en: '- Flag every requirement in the specifications that the solution does not cover.', when: ao },
      { fr: '- Le client d\'abord : parle de ses enjeux avant de parler de nous.', en: '- Client first: talk about their stakes before talking about us.' }
    ],
    quality: [
      { fr: '- [ ] Chaque point de la solution est relié à un enjeu du client.', en: '- [ ] Every part of the solution is tied to a client stake.' },
      { fr: '- [ ] Aucune exigence du cahier des charges n\'est oubliée.', en: '- [ ] No requirement in the specifications is missed.', when: ao }
    ]
  }
}

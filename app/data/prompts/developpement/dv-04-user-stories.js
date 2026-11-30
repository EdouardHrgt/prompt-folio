/**
 * DV-04 — Rédiger des user stories et leurs critères d'acceptation.
 * Découpage epic / stories, critères Gherkin ou liste, estimation en points facultative ; export CSV.
 */
import { F } from '../fields.js'
import { all, csvFormat, filled, formatIs, is, jsonFormat, modeIs, strictFormatCheck } from '../helpers.js'

const DECOUPAGES = [
  { value: 'epic', label: { fr: 'Epic → stories', en: 'Epic → stories' } },
  { value: 'stories', label: { fr: 'Stories détaillées', en: 'Detailed stories' } }
]

const CRITERES = [
  { value: 'gherkin', label: { fr: 'Gherkin', en: 'Gherkin' }, hint: { fr: 'Étant donné / Quand / Alors', en: 'Given / When / Then' } },
  { value: 'liste', label: { fr: 'Liste simple', en: 'Simple list' } }
]

const estimation = filled('ESTIMATION')

export default {
  id: 'dv-04',
  domain: 'developpement',
  kinds: ['organiser', 'rediger'],
  icon: 'user-round-pen',
  version: '1.0.0',
  slug: { fr: 'user-stories', en: 'user-stories' },
  title: { fr: 'Rédiger des user stories', en: 'Write user stories' },
  summary: {
    fr: 'Un besoin découpé en stories testables, avec critères d\'acceptation, cas limites et questions pour le métier.',
    en: 'A need broken into testable stories, with acceptance criteria, edge cases and questions for the business.'
  },

  roles: ['product-owner', 'qa', 'lead-dev'],
  defaultRole: 'product-owner',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'JSON', 'CSV'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TABLEAU', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.textarea('BESOIN_PRODUIT', { fr: 'Le besoin', en: 'The need' }, {
      required: true,
      placeholder: { fr: 'Ex. : les clients veulent suivre leur commande sans appeler le service client', en: 'E.g. customers want to track their order without calling support' }
    }),
    F.tags('UTILISATEURS', { fr: 'Utilisateurs concernés', en: 'Users involved' }, {
      placeholder: { fr: 'Ex. : client connecté', en: 'E.g. signed-in customer' }
    }),
    F.textarea('CONTEXTE_PRODUIT', { fr: 'Contexte du produit', en: 'Product context' }, {
      help: { fr: 'Ce qui existe déjà, les écrans ou services concernés.', en: 'What already exists, the screens or services involved.' }
    }),
    F.textarea('CONTRAINTES_PRODUIT', { fr: 'Contraintes', en: 'Constraints' }, {
      placeholder: { fr: 'Ex. : RGPD, délai, système existant à garder', en: 'E.g. GDPR, deadline, legacy system to keep' }
    }),
    F.choice('segmented', 'DECOUPAGE', { fr: 'Découpage', en: 'Breakdown' }, DECOUPAGES),
    F.choice('segmented', 'FORMAT_CRITERES', { fr: 'Critères d\'acceptation', en: 'Acceptance criteria' }, CRITERES),
    F.toggle('ESTIMATION', { fr: 'Estimer en points', en: 'Estimate in story points' }, { default: false })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : transformer un besoin en stories petites, testables et utiles, que l\'équipe peut développer sans revenir poser dix questions.',
      en: 'Your mission: turn a need into small, testable, valuable stories the team can build without coming back with ten questions.'
    },
    context: [
      { fr: 'Je dois découper le besoin décrit dans <besoin> en user stories.', en: 'I need to break the need described in <need> into user stories.' }
    ],
    data: [
      { tag: { fr: 'besoin', en: 'need' }, items: ['BESOIN_PRODUIT', 'UTILISATEURS', 'CONTEXTE_PRODUIT', 'CONTRAINTES_PRODUIT'] }
    ],
    task: [
      {
        fr: '1. Identifie les utilisateurs et leurs objectifs ; si un utilisateur évident manque, ajoute-le en le signalant.',
        en: '1. Identify the users and their goals; if an obvious user is missing, add it and flag it.'
      },
      { fr: '2. Formule l\'epic en une phrase, puis découpe-la en stories livrables indépendamment.', en: '2. State the epic in one sentence, then break it into independently deliverable stories.', when: is('DECOUPAGE', 'epic') },
      { fr: '2. Rédige des stories détaillées couvrant tout le besoin.', en: '2. Write detailed stories covering the whole need.', when: is('DECOUPAGE', 'stories') },
      {
        fr: '3. Écris chaque story au format « En tant que [utilisateur], je veux [action] afin de [bénéfice] » et vérifie-la avec INVEST (indépendante, négociable, utile, estimable, petite, testable) ; découpe celles qui sont trop grosses.',
        en: '3. Write each story as "As a [user], I want [action] so that [benefit]" and check it against INVEST (independent, negotiable, valuable, estimable, small, testable); split those that are too big.'
      },
      {
        fr: '4. Pour chaque story, écris les critères d\'acceptation au format Gherkin (Étant donné… Quand… Alors…), cas limites et erreurs compris.',
        en: '4. For each story, write the acceptance criteria in Gherkin (Given… When… Then…), including edge cases and errors.',
        when: is('FORMAT_CRITERES', 'gherkin')
      },
      {
        fr: '4. Pour chaque story, écris les critères d\'acceptation sous forme de liste vérifiable, cas limites et erreurs compris.',
        en: '4. For each story, write the acceptance criteria as a verifiable list, including edge cases and errors.',
        when: is('FORMAT_CRITERES', 'liste')
      },
      {
        fr: '5. Estime chaque story en points (1, 2, 3, 5, 8, 13) ; signale celles à 13 points comme à découper.',
        en: '5. Estimate each story in points (1, 2, 3, 5, 8, 13); flag those at 13 points as needing a split.',
        when: estimation
      },
      { fr: '6. Liste les questions à poser au métier avant le développement.', en: '6. List the questions to ask the business before development.' }
    ],
    mode: [
      {
        fr: '- Ne crée aucune fonctionnalité absente du besoin. Une hypothèse nécessaire est signalée [HYPOTHÈSE].',
        en: '- Do not create any feature that is not in the need. Any necessary assumption is flagged [ASSUMPTION].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Tu peux proposer des stories complémentaires utiles, étiquetées [PROPOSITION], séparées des stories issues du besoin.',
        en: '- You may suggest useful additional stories, labelled [SUGGESTION], kept apart from the stories derived from the need.',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: '| ID | En tant que | Je veux | Afin de | Critères d\'acceptation | Points |', en: '| ID | As a | I want | So that | Acceptance criteria | Points |', when: all(formatIs('TABLEAU'), estimation) },
      { fr: '| ID | En tant que | Je veux | Afin de | Critères d\'acceptation |', en: '| ID | As a | I want | So that | Acceptance criteria |', when: all(formatIs('TABLEAU'), v => !estimation(v)) },
      { fr: 'Puis les questions pour le métier.', en: 'Then the questions for the business.', when: formatIs('TABLEAU') },
      jsonFormat({
        fr: '{"epic": "", "stories": [{"id": "US-1", "en_tant_que": "", "je_veux": "", "afin_de": "", "criteres": [], "points": null}], "questions": []}',
        en: '{"epic": "", "stories": [{"id": "US-1", "as_a": "", "i_want": "", "so_that": "", "criteria": [], "points": null}], "questions": []}'
      }),
      csvFormat(
        { fr: 'ID;Titre;Description;Criteres;Points', en: 'ID;Title;Description;Criteria;Points' },
        {
          fr: 'Une story par ligne. Description = « En tant que… je veux… afin de… » ; critères séparés par « | » ; Points vide si non estimé. Champs entre guillemets doubles. Pour un import dans Jira, Trello ou un tableur.',
          en: 'One story per row. Description = "As a… I want… so that…"; criteria separated by "|"; Points empty if not estimated. Fields in double quotes. For import into Jira, Trello or a spreadsheet.'
        }
      )
    ],
    constraints: [
      { fr: '- Une story = une valeur pour un utilisateur, pas une tâche technique.', en: '- One story = value for a user, not a technical task.' },
      { fr: '- Chaque critère d\'acceptation est vérifiable par un test.', en: '- Every acceptance criterion can be checked by a test.' }
    ],
    quality: [
      { fr: '- [ ] Tout le besoin est couvert par les stories.', en: '- [ ] The whole need is covered by the stories.' },
      { fr: '- [ ] Chaque story a au moins un cas limite ou d\'erreur.', en: '- [ ] Every story has at least one edge or error case.' },
      strictFormatCheck(['JSON', 'CSV'])
    ]
  }
}

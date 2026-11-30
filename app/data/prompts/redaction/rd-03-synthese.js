/**
 * RD-03 — Compte rendu de réunion ou note de synthèse.
 * Le type choisi adapte les champs (réunion : objet, date, participants ; synthèse : question à trancher)
 * et l'ensemble des étapes.
 */
import { F } from '../fields.js'
import { all, filled, formatIs, is, missing, modeIs } from '../helpers.js'

const TYPES = [
  { value: 'compte-rendu', label: { fr: 'Compte rendu de réunion', en: 'Meeting minutes' }, prompt: { fr: 'compte rendu de réunion', en: 'meeting minutes' } },
  { value: 'synthese', label: { fr: 'Note de synthèse', en: 'Briefing note' }, prompt: { fr: 'note de synthèse', en: 'briefing note' } }
]

const cr = is('TYPE_SYNTHESE', 'compte-rendu')
const synthese = is('TYPE_SYNTHESE', 'synthese')
const byType = map => v => map[v.TYPE_SYNTHESE] ?? map['compte-rendu']

export default {
  id: 'rd-03',
  domain: 'redaction',
  kinds: ['rediger', 'analyser'],
  icon: 'notebook-pen',
  version: '1.0.0',
  slug: { fr: 'compte-rendu-et-synthese', en: 'minutes-and-briefing-note' },
  title: { fr: 'Rédiger un compte rendu ou une note de synthèse', en: 'Write minutes or a briefing note' },
  summary: {
    fr: 'À partir de notes brutes ou d\'un document long : l\'essentiel en tête, les décisions et le plan d\'actions.',
    en: 'From raw notes or a long document: the key points first, decisions and the action plan.'
  },

  roles: ['assistant-direction', 'manager', 'redacteur-technique'],
  defaultRole: 'assistant-direction',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE', 'LISTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: true, longueur: true, tons: ['neutre', 'formel', 'direct'] },

  fields: [
    F.choice('segmented', 'TYPE_SYNTHESE', { fr: 'Vous voulez', en: 'You want' }, TYPES),
    F.text('REUNION_OBJET', { fr: 'Objet de la réunion', en: 'Meeting purpose' }, {
      showIf: cr,
      promptLabel: { fr: 'Objet', en: 'Purpose' },
      placeholder: { fr: 'Ex. : comité de pilotage n° 3 du projet Atlas', en: 'E.g. Atlas project steering committee no. 3' }
    }),
    F.date('REUNION_DATE', { fr: 'Date', en: 'Date' }, { showIf: cr }),
    F.tags('PARTICIPANTS', { fr: 'Participants', en: 'Attendees' }, {
      showIf: cr,
      help: { fr: 'Nom et fonction, une étiquette par personne.', en: 'Name and role, one tag per person.' },
      placeholder: { fr: 'Ex. : Léa Martin (DSI)', en: 'E.g. Lea Martin (CIO)' }
    }),
    F.text('QUESTION', { fr: 'Question à laquelle la note doit répondre', en: 'Question the note must answer' }, {
      showIf: synthese,
      placeholder: { fr: 'Ex. : faut-il renouveler ce contrat ?', en: 'E.g. should we renew this contract?' }
    }),
    F.textarea('MATIERE', byType({
      'compte-rendu': { fr: 'Vos notes de réunion', en: 'Your meeting notes' },
      synthese: { fr: 'Le document à synthétiser', en: 'The document to summarise' }
    }), {
      required: true,
      help: byType({
        'compte-rendu': { fr: 'Notes brutes ou transcription, même désordonnées.', en: 'Raw notes or a transcript, even messy ones.' },
        synthese: { fr: 'Collez le texte, ou joignez le fichier à la conversation et indiquez son nom ici.', en: 'Paste the text, or attach the file to the conversation and give its name here.' }
      })
    }),
    F.toggle('ACTIONS', { fr: 'Extraire les décisions et le plan d\'actions', en: 'Extract decisions and the action plan' }, { default: true, showIf: cr })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : transformer une matière brute en un document court, fidèle et directement utilisable par quelqu\'un qui n\'était pas là.',
      en: 'Your mission: turn raw material into a short, faithful document that someone who was not there can use straight away.'
    },
    context: [
      {
        fr: 'Je dois rédiger le compte rendu de la réunion décrite dans <reunion>, à partir des notes fournies dans <matiere>.',
        en: 'I need to write the minutes of the meeting described in <meeting>, from the notes provided in <material>.',
        when: cr
      },
      {
        fr: 'Je dois rédiger une note de synthèse du document fourni dans <matiere>.',
        en: 'I need to write a briefing note on the document provided in <material>.',
        when: synthese
      }
    ],
    data: [
      { tag: { fr: 'reunion', en: 'meeting' }, items: ['REUNION_OBJET', 'REUNION_DATE', 'PARTICIPANTS'] },
      { tag: { fr: 'matiere', en: 'material' }, items: [{ key: 'MATIERE', render: raw => raw.trim() }] }
    ],
    task: [
      // Compte rendu
      { fr: '1. Repère dans les notes les sujets abordés, les décisions, les actions et les points en suspens.', en: '1. Identify in the notes the topics covered, decisions, actions and open points.', when: cr },
      { fr: '2. Rédige un résumé de 3 phrases au maximum : ce qui a été décidé et ce qui reste à faire.', en: '2. Write a summary of 3 sentences at most: what was decided and what remains to be done.', when: cr },
      {
        fr: '3. Pour chaque sujet, résume les échanges essentiels en quelques lignes, sans attribuer à quelqu\'un un propos que les notes ne lui attribuent pas.',
        en: '3. For each topic, summarise the key discussion in a few lines, without attributing to anyone a statement the notes do not attribute to them.',
        when: cr
      },
      {
        fr: '4. Liste les décisions prises, puis le plan d\'actions : action, responsable, échéance. Un responsable ou une échéance absents des notes s\'écrivent [À DÉFINIR].',
        en: '4. List the decisions made, then the action plan: action, owner, deadline. An owner or deadline missing from the notes is written [TO BE SET].',
        when: all(cr, filled('ACTIONS'))
      },
      { fr: '5. Liste les points en suspens et les questions à trancher lors de la prochaine réunion.', en: '5. List the open points and the questions to settle at the next meeting.', when: cr },
      // Note de synthèse
      { fr: '1. Identifie le propos central du document et sa structure.', en: '1. Identify the document\'s central point and its structure.', when: synthese },
      {
        fr: '2. Rédige le message essentiel en 3 phrases au maximum.',
        en: '2. Write the key message in 3 sentences at most.',
        when: all(synthese, missing('QUESTION'))
      },
      {
        fr: '2. Rédige le message essentiel en 3 phrases au maximum, en répondant à la question : {{QUESTION}}',
        en: '2. Write the key message in 3 sentences at most, answering the question: {{QUESTION}}',
        when: all(synthese, filled('QUESTION'))
      },
      {
        fr: '3. Développe les points clés par ordre d\'importance pour le lecteur, et non dans l\'ordre du document, avec les chiffres qui les appuient.',
        en: '3. Develop the key points in order of importance to the reader, not in the document\'s order, with the figures that support them.',
        when: synthese
      },
      { fr: '4. Signale les limites, les incertitudes ou les contradictions du document.', en: '4. Flag the document\'s limits, uncertainties or contradictions.', when: synthese },
      {
        fr: '5. Termine par ce que le lecteur doit en retenir pour agir : décisions à prendre, points de vigilance.',
        en: '5. End with what the reader must take away to act: decisions to make, points to watch.',
        when: synthese
      }
    ],
    mode: [
      {
        fr: '- N\'utilise que la matière fournie : aucun fait, chiffre, nom ou décision ajouté. Un passage illisible ou ambigu est signalé [À VÉRIFIER].',
        en: '- Only use the material provided: no added fact, figure, name or decision. An illegible or ambiguous passage is flagged [TO CHECK].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Les faits viennent uniquement de la matière fournie. Tes analyses ou recommandations sont séparées des faits et étiquetées [ANALYSE].',
        en: '- Facts come only from the material provided. Your analyses or recommendations are kept apart from the facts and labelled [ANALYSIS].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Un document avec intertitres, prêt à envoyer.', en: 'A document with headings, ready to send.', when: formatIs('TEXTE') },
      {
        fr: 'Le plan d\'actions en tableau :\n| Action | Responsable | Échéance |',
        en: 'The action plan as a table:\n| Action | Owner | Deadline |',
        when: all(formatIs('TEXTE'), cr, filled('ACTIONS'))
      },
      { fr: 'Des listes courtes sous chaque intertitre, lisibles en une minute.', en: 'Short lists under each heading, readable in one minute.', when: formatIs('LISTE') }
    ],
    constraints: [
      { fr: '- Reprends les chiffres, noms et dates exactement comme dans la matière fournie.', en: '- Reproduce figures, names and dates exactly as in the material provided.' },
      { fr: '- Rapporte les échanges sans les juger, et laisse de côté les apartés hors sujet.', en: '- Report the discussion without judging it, and leave out off-topic asides.', when: cr },
      { fr: '- Va à l\'essentiel : le lecteur n\'a pas le temps de lire le document d\'origine.', en: '- Get to the point: the reader does not have time to read the original document.', when: synthese }
    ],
    quality: [
      { fr: '- [ ] Chaque fait, chiffre et décision figure dans la matière fournie.', en: '- [ ] Every fact, figure and decision appears in the material provided.' },
      { fr: '- [ ] Chaque action a un responsable et une échéance, ou [À DÉFINIR].', en: '- [ ] Every action has an owner and a deadline, or [TO BE SET].', when: all(cr, filled('ACTIONS')) },
      { fr: '- [ ] Le message essentiel se comprend sans lire la suite.', en: '- [ ] The key message makes sense without reading the rest.', when: synthese }
    ]
  }
}

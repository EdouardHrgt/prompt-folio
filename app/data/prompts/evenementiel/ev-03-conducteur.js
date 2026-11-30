/**
 * EV-03 — Conducteur du jour J (déroulé minute par minute).
 * Programme saisi en tableau, avec un déroulé type à pré-remplir.
 */
import { F } from '../fields.js'
import { eventFields } from './fields.js'
import { csvFormat, filled, formatIs, modeIs, strictFormatCheck } from '../helpers.js'

const KEYS = ['TYPE_EVENT', 'DATE_EVENT', 'LIEU', 'PARTICIPANTS_NB']

const DEROULE_TYPE = [
  ['08:30', 'Accueil café', 'Welcome coffee'],
  ['09:15', 'Ouverture', 'Opening'],
  ['09:30', 'Séquence 1', 'Session 1'],
  ['10:45', 'Pause', 'Break'],
  ['11:00', 'Séquence 2', 'Session 2'],
  ['12:30', 'Déjeuner', 'Lunch'],
  ['14:00', 'Séquence 3', 'Session 3'],
  ['16:30', 'Clôture', 'Closing']
]

export default {
  id: 'ev-03',
  domain: 'evenementiel',
  kinds: ['organiser'],
  icon: 'timer',
  version: '1.0.0',
  slug: { fr: 'conducteur-jour-j', en: 'run-of-show' },
  title: { fr: 'Écrire le conducteur du jour J', en: 'Write the run of show' },
  summary: {
    fr: 'Le déroulé minute par minute avec la technique et les responsables, des marges, des points de bascule et des plans B.',
    en: 'The minute-by-minute schedule with tech and owners, buffers, fallback points and backup plans.'
  },

  roles: ['regisseur', 'chef-projet-evenementiel'],
  defaultRole: 'regisseur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'CSV'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TABLEAU', INFOS: 'ferme', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    ...eventFields(KEYS),
    F.text('HORAIRES', { fr: 'Horaires', en: 'Times' }, {
      required: true,
      group: 'evenement',
      placeholder: { fr: 'Ex. : 8 h 30 – 17 h 30', en: 'E.g. 8:30 am – 5:30 pm' }
    }),
    F.tags('SALLES', { fr: 'Salles et espaces', en: 'Rooms and spaces' }, {
      group: 'evenement',
      placeholder: { fr: 'Ex. : plénière', en: 'E.g. main hall' }
    }),
    F.table('PROGRAMME', { fr: 'Programme', en: 'Programme' }, [
      F.text('heure', { fr: 'Heure', en: 'Time' }, { required: true }),
      F.text('sequence', { fr: 'Séquence', en: 'Session' }, { required: true }),
      F.text('intervenant', { fr: 'Intervenant', en: 'Speaker' }),
      F.text('technique', { fr: 'Besoins techniques', en: 'Tech needs' })
    ], {
      required: true,
      min: 2,
      max: 30,
      addLabel: { fr: 'Ajouter une séquence', en: 'Add a session' },
      presetLabel: { fr: 'Partir d\'un déroulé type', en: 'Start from a typical day' },
      preset: (v, locale) => DEROULE_TYPE.map(([heure, fr, en]) => ({ heure, sequence: locale === 'en' ? en : fr, intervenant: '', technique: '' }))
    }),
    F.tags('EQUIPE_SUR_PLACE', { fr: 'Équipe sur place', en: 'On-site team' }, {
      help: { fr: 'Nom et rôle, une étiquette par personne.', en: 'Name and role, one tag per person.' },
      placeholder: { fr: 'Ex. : Karim (technique)', en: 'E.g. Karim (tech)' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire un conducteur que toute l\'équipe peut suivre sans hésiter, et qui prévoit quoi faire quand le programme dérape.',
      en: 'Your mission: write a run of show the whole team can follow without hesitation, with what to do when the schedule slips.'
    },
    context: [
      { fr: 'Je prépare le jour J de l\'événement décrit dans <evenement>, avec le programme fourni dans <programme>.', en: 'I am preparing the day of the event described in <event>, with the programme provided in <programme>.' }
    ],
    data: [
      { tag: { fr: 'evenement', en: 'event' }, items: [...KEYS, 'HORAIRES', 'SALLES', 'EQUIPE_SUR_PLACE'] },
      {
        tag: { fr: 'programme', en: 'programme' },
        items: [{
          key: 'PROGRAMME',
          render: rows => rows.filter(r => r.sequence?.trim()).map(r => {
            const extra = [r.intervenant?.trim(), r.technique?.trim()].filter(Boolean).join(' ; ')
            return `- ${r.heure?.trim() || '?'} — ${r.sequence.trim()}${extra ? ` (${extra})` : ''}`
          }).join('\n')
        }]
      }
    ],
    task: [
      {
        fr: '1. Vérifie la cohérence du programme : chevauchements, pauses suffisantes, temps de déplacement entre salles, heure de fin. Signale chaque problème.',
        en: '1. Check the programme for consistency: overlaps, enough breaks, travel time between rooms, finish time. Flag every issue.'
      },
      {
        fr: '2. Écris le conducteur minute par minute, de l\'installation au démontage : heure, durée, séquence, lieu, intervenant, technique (micro, vidéo, lumière, son), responsable, consignes.',
        en: '2. Write the minute-by-minute run of show, from set-up to tear-down: time, duration, session, location, speaker, tech (mic, video, lighting, sound), owner, instructions.'
      },
      { fr: '3. Intègre des marges de sécurité aux transitions les plus risquées.', en: '3. Build safety buffers into the riskiest transitions.' },
      {
        fr: '4. Définis les points de bascule : pour les 3 moments les plus exposés, ce qu\'on raccourcit ou supprime en cas de 15 minutes de retard.',
        en: '4. Define the fallback points: for the 3 most exposed moments, what gets shortened or dropped if running 15 minutes late.'
      },
      { fr: '5. Dresse la checklist technique : la veille, puis une heure avant l\'ouverture.', en: '5. Draw up the tech checklist: the day before, then one hour before opening.' },
      { fr: '6. Prévois les plans B : intervenant absent, panne vidéo ou son, salle indisponible.', en: '6. Plan the backups: absent speaker, video or sound failure, room unavailable.' }
    ],
    mode: [
      {
        fr: '- N\'invente ni intervenant, ni horaire imposé, ni membre de l\'équipe : écris [À DÉFINIR].',
        en: '- Do not invent any speaker, fixed time or team member: write [TO BE SET].',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Respecte le programme fourni ; tu peux proposer des ajustements, étiquetés [PROPOSITION], sans modifier le programme lui-même. Ce qui manque s\'écrit [À DÉFINIR].',
        en: '- Follow the programme provided; you may suggest adjustments, labelled [SUGGESTION], without changing the programme itself. Anything missing is written [TO BE SET].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      {
        fr: 'Les problèmes repérés d\'abord, puis le conducteur en tableau :\n| Heure | Durée | Séquence | Lieu | Intervenant | Technique | Responsable | Consignes |\nPuis les points de bascule, la checklist technique et les plans B en listes courtes.',
        en: 'Issues found first, then the run of show as a table:\n| Time | Duration | Session | Location | Speaker | Tech | Owner | Instructions |\nThen fallback points, tech checklist and backup plans as short lists.',
        when: formatIs('TABLEAU')
      },
      csvFormat(
        { fr: 'Heure;Duree;Sequence;Lieu;Intervenant;Technique;Responsable;Consignes', en: 'Time;Duration;Session;Location;Speaker;Tech;Owner;Instructions' },
        { fr: 'Une ligne par séquence, installation et démontage compris.', en: 'One row per session, set-up and tear-down included.' }
      )
    ],
    constraints: [
      { fr: '- Les responsables viennent de l\'équipe sur place.', en: '- Owners come from the on-site team.', when: filled('EQUIPE_SUR_PLACE') }
    ],
    quality: [
      { fr: '- [ ] Les durées s\'enchaînent sans trou ni chevauchement.', en: '- [ ] Durations follow on with no gap or overlap.' },
      { fr: '- [ ] Chaque séquence a un responsable ou [À DÉFINIR].', en: '- [ ] Every session has an owner or [TO BE SET].' },
      strictFormatCheck(['CSV'])
    ]
  }
}

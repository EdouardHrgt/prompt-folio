/**
 * MR-04 — Préparer l'intégration d'un nouveau : avant l'arrivée, première semaine, plan 30-60-90 jours.
 */
import { F } from '../fields.js'
import { MGMT } from './fields.js'
import { is, modeIs } from '../helpers.js'

const PROFILS = [
  ['debutant', 'Débutant', 'Junior'],
  ['experimente', 'Expérimenté', 'Experienced'],
  ['manager', 'Manager', 'Manager'],
  ['alternant', 'Alternant / stagiaire', 'Apprentice / intern']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const MODES_TRAVAIL = [
  { value: 'site', label: { fr: 'Sur site', en: 'On site' }, prompt: { fr: 'sur site', en: 'on site' } },
  { value: 'hybride', label: { fr: 'Hybride', en: 'Hybrid' }, prompt: { fr: 'en hybride', en: 'hybrid' } },
  { value: 'distance', label: { fr: '100 % à distance', en: 'Fully remote' }, prompt: { fr: '100 % à distance', en: 'fully remote' } }
]

export default {
  id: 'mr-04',
  domain: 'management',
  kinds: ['organiser'],
  icon: 'door-open',
  version: '1.0.0',
  slug: { fr: 'integrer-un-nouveau', en: 'onboard-a-new-hire' },
  title: { fr: 'Préparer l\'intégration d\'un nouveau', en: 'Plan a new hire\'s onboarding' },
  summary: {
    fr: 'Check-list avant l\'arrivée, première semaine jour par jour, plan 30-60-90 jours, parrain et mail de bienvenue.',
    en: 'Pre-arrival checklist, first week day by day, 30-60-90 day plan, buddy and welcome email.'
  },

  roles: ['manager', 'responsable-rh'],
  defaultRole: 'manager',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'TEXTE', 'LISTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    MGMT.poste(),
    F.date('DATE_ARRIVEE', { fr: 'Date d\'arrivée', en: 'Start date' }),
    F.choice('chips', 'PROFIL_NOUVEAU', { fr: 'Profil', en: 'Profile' }, PROFILS),
    F.choice('segmented', 'MODE_TRAVAIL', { fr: 'Organisation', en: 'Work setup' }, MODES_TRAVAIL),
    MGMT.taille(),
    F.textarea('EQUIPE_OUTILS', { fr: 'Équipe, outils, personnes clés', en: 'Team, tools, key people' }, {
      help: { fr: 'Qui il ou elle doit rencontrer, les outils à maîtriser, les premiers dossiers.', en: 'Who they need to meet, the tools to master, the first assignments.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : faire en sorte que la nouvelle recrue se sente attendue, soit vite autonome et ait envie de rester.',
      en: 'Your mission: make the new hire feel expected, become autonomous quickly and want to stay.'
    },
    context: [{ fr: 'J\'accueille une nouvelle personne au poste de {{POSTE_MR}}, profil {{PROFIL_NOUVEAU}}, {{MODE_TRAVAIL}}.', en: 'I am welcoming a new person as {{POSTE_MR}}, profile {{PROFIL_NOUVEAU}}, {{MODE_TRAVAIL}}.' }],
    data: [{ tag: { fr: 'integration', en: 'onboarding' }, items: ['DATE_ARRIVEE', 'TAILLE_ENTREPRISE', 'EQUIPE_OUTILS'] }],
    task: [
      { fr: '1. Check-list avant l\'arrivée : matériel, accès, place ou équipement à distance, message d\'accueil, agenda de la première semaine.', en: '1. Pre-arrival checklist: equipment, access, desk or remote kit, welcome message, first-week calendar.' },
      { fr: '2. Programme de la première semaine, jour par jour : rencontres, formations, première mission concrète.', en: '2. First-week programme, day by day: meetings, training, first concrete task.' },
      { fr: '3. Plan 30-60-90 jours : un objectif clair par étape et ce qui montre qu\'il est atteint.', en: '3. 30-60-90 day plan: one clear objective per stage and what shows it is met.' },
      { fr: '4. Le rôle du parrain ou de la marraine, et les points d\'étape avec le manager.', en: '4. The buddy\'s role, and the check-ins with the manager.' },
      { fr: '5. Rédige le mail de bienvenue à envoyer quelques jours avant l\'arrivée.', en: '5. Write the welcome email to send a few days before the start date.' }
    ],
    mode: [
      { fr: '- Uniquement les informations fournies.', en: '- Only the information provided.', when: modeIs('FACTUEL') },
      { fr: '- Tu peux ajouter les étapes d\'intégration habituelles manquantes, étiquetées [À ADAPTER].', en: '- You may add usual onboarding steps that are missing, labelled [TO ADAPT].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'La première semaine et le plan 30-60-90 en tableaux | Moment | Activité | Avec qui | Résultat attendu | ; le reste en listes.', en: 'The first week and the 30-60-90 plan as tables | When | Activity | With whom | Expected result |; the rest as lists.', when: v => v.FORMAT === 'TABLEAU' },
      { fr: 'Un document rédigé, une section par étape.', en: 'A written document, one section per step.', when: v => v.FORMAT === 'TEXTE' },
      { fr: 'Des check-lists à cocher, une par étape.', en: 'Tick-box checklists, one per step.', when: v => v.FORMAT === 'LISTE' }
    ],
    constraints: [
      { fr: '- À distance : prévois des rendez-vous visio quotidiens la première semaine et un moment informel avec l\'équipe.', en: '- Remote: plan daily video check-ins in the first week and an informal moment with the team.', when: is('MODE_TRAVAIL', 'distance', 'hybride') },
      { fr: '- Alternant ou stagiaire : relie les missions au programme de la formation et prévois le lien avec l\'école.', en: '- Apprentice or intern: link duties to the study programme and plan contact with the school.', when: is('PROFIL_NOUVEAU', 'alternant') },
      { fr: '- Pas de surcharge : la première semaine laisse du temps pour s\'installer et poser des questions.', en: '- No overload: the first week leaves time to settle in and ask questions.' }
    ],
    quality: [
      { fr: '- [ ] Une première mission concrète est prévue dès la première semaine.', en: '- [ ] A first concrete task is planned in the first week.' },
      { fr: '- [ ] Chaque étape du plan a un objectif vérifiable.', en: '- [ ] Every stage of the plan has a checkable objective.' }
    ]
  }
}

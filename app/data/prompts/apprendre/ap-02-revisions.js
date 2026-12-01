/**
 * AP-02 — Plan de révision : répétition espacée, tests de rappel, priorités, marge.
 */
import { F } from '../fields.js'
import { accuracyRule, homeworkRule, LEARN, learnerFields } from './fields.js'
import { filled, missing, modeIs } from '../helpers.js'

export default {
  id: 'ap-02',
  domain: 'apprendre',
  kinds: ['organiser'],
  icon: 'calendar-clock',
  version: '1.0.0',
  slug: { fr: 'plan-de-revision', en: 'revision-plan' },
  title: { fr: 'Se faire un plan de révision', en: 'Make a revision plan' },
  summary: {
    fr: 'Un planning tenable jusqu\'à l\'examen, construit sur la répétition espacée et les tests de rappel, points faibles en priorité.',
    en: 'A realistic schedule up to the exam, built on spaced repetition and retrieval practice, weak points first.'
  },

  roles: ['coach-apprentissage', 'professeur'],
  defaultRole: 'coach-apprentissage',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'LISTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.text('OBJECTIF_REVISION', { fr: 'Objectif', en: 'Goal' }, {
      required: true,
      placeholder: { fr: 'Ex. : partiel de statistiques, certification AWS, bac de français', en: 'E.g. statistics exam, AWS certification, final French exam' }
    }),
    F.date('DATE_EXAMEN', { fr: 'Date de l\'examen', en: 'Exam date' }),
    F.text('TEMPS_DISPO', { fr: 'Temps disponible', en: 'Time available' }, {
      placeholder: { fr: 'Ex. : 1 h par jour en semaine, 3 h le samedi', en: 'E.g. 1 hour a day on weekdays, 3 hours on Saturday' }
    }),
    F.date('DATE_DEBUT_REV', { fr: 'Début des révisions', en: 'Revision start' }, {
      help: { fr: 'Facultatif : aujourd\'hui par défaut.', en: 'Optional: today by default.' }
    }),
    F.textarea('PROGRAMME', { fr: 'Le programme', en: 'The syllabus' }, {
      help: { fr: 'Les chapitres ou thèmes, avec leur coefficient ou leur poids si vous le connaissez.', en: 'The chapters or topics, with their weighting if you know it.' }
    }),
    F.text('POINTS_FAIBLES', { fr: 'Points faibles', en: 'Weak points' }, {
      promptLabel: { fr: 'Mes points faibles', en: 'My weak points' }
    }),
    ...learnerFields()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : me construire un planning de révision réaliste, que je peux vraiment tenir, et qui fait retenir durablement.',
      en: 'Your mission: build me a realistic revision schedule that I can actually stick to, and that makes learning last.'
    },
    context: [{ fr: 'Je prépare : {{OBJECTIF_REVISION}}.', en: 'I am preparing for: {{OBJECTIF_REVISION}}.' }],
    data: [
      { tag: { fr: 'calendrier', en: 'calendar' }, items: ['DATE_EXAMEN', 'DATE_DEBUT_REV', 'TEMPS_DISPO'] },
      { tag: { fr: 'programme', en: 'syllabus' }, items: ['PROGRAMME', 'POINTS_FAIBLES'] },
      { tag: { fr: 'apprenant', en: 'learner' }, items: ['NIVEAU_APP', 'CONTEXTE_APP', 'CLASSE'] }
    ],
    task: [
      { fr: '1. Calcule le temps total disponible jusqu\'à l\'examen et répartis-le entre les chapitres selon leur poids et mes points faibles.', en: '1. Work out the total time available until the exam and split it across chapters by weight and my weak points.' },
      {
        fr: '2. Construis le planning : chaque chapitre est revu plusieurs fois à intervalles croissants (par exemple J+1, J+3, J+7, J+14), et chaque séance commence par un test de rappel plutôt qu\'une relecture.',
        en: '2. Build the schedule: each chapter is reviewed several times at growing intervals (e.g. D+1, D+3, D+7, D+14), and each session starts with a recall test rather than rereading.'
      },
      { fr: '3. Alterne les sujets dans une même semaine plutôt que de bloquer un chapitre entier.', en: '3. Mix topics within a week rather than blocking a whole chapter.' },
      { fr: '4. Garde environ 15 % de marge pour les imprévus, et les derniers jours pour des examens blancs.', en: '4. Keep about 15% slack for the unexpected, and the last days for mock exams.' },
      { fr: '5. Explique en 3 lignes comment se déroule une séance type.', en: '5. Explain in 3 lines how a typical session runs.' }
    ],
    mode: [
      { fr: '- Uniquement le programme et les contraintes indiqués.', en: '- Only the syllabus and constraints given.', when: modeIs('FACTUEL') },
      { fr: '- Si le programme n\'est pas détaillé, propose un découpage type, étiqueté [À ADAPTER].', en: '- If the syllabus is not detailed, suggest a typical breakdown, labelled [TO ADAPT].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Le planning en tableau | Date ou semaine | Durée | Chapitre | Type de séance (découverte, rappel, exercices, examen blanc) |, puis les explications en liste courte.', en: 'The schedule as a table | Date or week | Duration | Chapter | Session type (new, recall, exercises, mock exam) |, then the explanations as a short list.', when: v => v.FORMAT === 'TABLEAU' },
      { fr: 'Le planning en liste, une ligne par séance, à cocher au fil des jours.', en: 'The schedule as a list, one line per session, to tick off day by day.', when: v => v.FORMAT === 'LISTE' }
    ],
    constraints: [
      { fr: '- La date de l\'examen ou le temps disponible manquent : pose-moi la question avant de faire le planning.', en: '- The exam date or the time available is missing: ask me before making the schedule.', when: v => missing('DATE_EXAMEN')(v) || missing('TEMPS_DISPO')(v) },
      { fr: '- Ne dépasse jamais le temps disponible indiqué ; prévois au moins un jour de repos par semaine.', en: '- Never exceed the stated time available; plan at least one rest day per week.', when: filled('TEMPS_DISPO') },
      accuracyRule,
      homeworkRule
    ],
    quality: [
      { fr: '- [ ] Chaque chapitre est revu au moins 3 fois avant l\'examen.', en: '- [ ] Each chapter is reviewed at least 3 times before the exam.' },
      { fr: '- [ ] Le total des séances tient dans le temps disponible.', en: '- [ ] The total of sessions fits the time available.' }
    ]
  }
}

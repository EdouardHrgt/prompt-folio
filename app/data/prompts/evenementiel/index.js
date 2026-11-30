import roles from './roles.js'
import ev01 from './ev-01-organisation.js'
import ev02 from './ev-02-concept.js'
import ev03 from './ev-03-conducteur.js'
import ev04 from './ev-04-communication.js'
import ev05 from './ev-05-bilan.js'

export default {
  id: 'evenementiel',
  slug: { fr: 'evenementiel', en: 'events' },
  icon: 'calendar',
  label: { fr: 'Événementiel', en: 'Events' },
  summary: {
    fr: 'Séminaires, salons, soirées d\'entreprise : organiser, imaginer, piloter le jour J, communiquer, faire le bilan.',
    en: 'Seminars, trade shows, company parties: plan, imagine, run the day, communicate, review.'
  },
  roles,
  templates: [ev01, ev02, ev03, ev04, ev05]
}

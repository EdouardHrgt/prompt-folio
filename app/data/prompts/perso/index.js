import roles from './roles.js'
import pe01 from './pe-01-fete.js'
import pe02 from './pe-02-repas.js'
import pe03 from './pe-03-cuisine.js'
import pe04 from './pe-04-vacances.js'
import pe05 from './pe-05-cadeau.js'
import pe06 from './pe-06-demenagement.js'
import pe07 from './pe-07-courrier.js'

export default {
  id: 'perso',
  slug: { fr: 'vie-perso', en: 'personal-life' },
  icon: 'home',
  label: { fr: 'Vie perso', en: 'Personal life' },
  summary: {
    fr: 'Fêtes, repas, vacances, cadeaux : s\'organiser sans stress.',
    en: 'Parties, meals, holidays, gifts: get organised, stress-free.'
  },
  roles,
  templates: [pe01, pe02, pe03, pe04, pe05, pe06, pe07]
}

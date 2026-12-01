import roles from './roles.js'
import mr01 from './mr-01-fiche-de-poste.js'
import mr02 from './mr-02-entretien-annuel.js'
import mr03 from './mr-03-retour-difficile.js'
import mr04 from './mr-04-integration.js'
import mr05 from './mr-05-reunion.js'
import mr06 from './mr-06-evaluer-candidats.js'

export default {
  id: 'management',
  slug: { fr: 'management-et-rh', en: 'management-and-hr' },
  icon: 'users',
  label: { fr: 'Management & RH', en: 'Management & HR' },
  summary: {
    fr: 'Recruter, intégrer, faire grandir, recadrer, animer : manager avec méthode et humanité.',
    en: 'Hire, onboard, develop, give feedback, run meetings: manage with method and humanity.'
  },
  roles,
  templates: [mr01, mr02, mr03, mr04, mr05, mr06]
}

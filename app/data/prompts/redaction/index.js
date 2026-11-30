import roles from './roles.js'
import rd01 from './rd-01-reecrire.js'
import rd02 from './rd-02-email-delicat.js'
import rd03 from './rd-03-synthese.js'
import rd04 from './rd-04-publication.js'
import rd05 from './rd-05-communique.js'

export default {
  id: 'redaction',
  slug: { fr: 'redaction', en: 'writing' },
  icon: 'pen',
  label: { fr: 'Rédaction & communication', en: 'Writing & communication' },
  summary: {
    fr: 'Réécrire, synthétiser, publier, annoncer : trouver les mots justes.',
    en: 'Rewrite, summarise, publish, announce: find the right words.'
  },
  roles,
  templates: [rd01, rd02, rd03, rd04, rd05]
}

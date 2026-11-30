import roles from './roles.js'
import dv01 from './dv-01-revue.js'
import dv02 from './dv-02-debug.js'
import dv03 from './dv-03-fonctionnalite.js'
import dv04 from './dv-04-user-stories.js'
import dv05 from './dv-05-documentation.js'
import dv06 from './dv-06-interface.js'

export default {
  id: 'developpement',
  slug: { fr: 'developpement', en: 'development' },
  icon: 'code',
  label: { fr: 'Développement', en: 'Development' },
  summary: {
    fr: 'Relire, déboguer, coder, concevoir une interface, découper un besoin, documenter.',
    en: 'Review, debug, code, design an interface, break down a need, document.'
  },
  roles,
  templates: [dv01, dv02, dv03, dv04, dv05, dv06]
}

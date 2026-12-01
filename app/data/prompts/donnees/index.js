import roles from './roles.js'
import dt01 from './dt-01-formule.js'
import dt02 from './dt-02-macro.js'
import dt03 from './dt-03-analyse.js'
import dt04 from './dt-04-tableau-de-bord.js'
import dt05 from './dt-05-sql.js'
import dt06 from './dt-06-nettoyage.js'

export default {
  id: 'donnees',
  slug: { fr: 'donnees-et-tableurs', en: 'data-and-spreadsheets' },
  icon: 'sheet',
  label: { fr: 'Données & tableurs', en: 'Data & spreadsheets' },
  summary: {
    fr: 'Formules, macros, analyses, tableaux de bord, SQL : des réponses qui marchent du premier coup dans votre outil.',
    en: 'Formulas, macros, analysis, dashboards, SQL: answers that work first time in your tool.'
  },
  roles,
  templates: [dt01, dt02, dt03, dt04, dt05, dt06]
}

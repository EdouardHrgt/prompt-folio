import roles from './roles.js'
import ca01 from './ca-01-cv.js'
import ca02 from './ca-02-lettre.js'
import ca03 from './ca-03-entretien.js'
import ca04 from './ca-04-salaire.js'
import ca05 from './ca-05-linkedin.js'

export default {
  id: 'carriere',
  slug: { fr: 'carriere-et-emploi', en: 'career-and-jobs' },
  icon: 'briefcase',
  label: { fr: 'Carrière & emploi', en: 'Career & jobs' },
  summary: {
    fr: 'Candidater, préparer un entretien, négocier : vous mettre en valeur sans rien inventer.',
    en: 'Apply, prepare an interview, negotiate: show yourself at your best without inventing anything.'
  },
  roles,
  templates: [ca01, ca02, ca03, ca04, ca05]
}

import roles from './roles.js'
import ap01 from './ap-01-comprendre.js'
import ap02 from './ap-02-revisions.js'
import ap03 from './ap-03-quiz.js'
import ap04 from './ap-04-tuteur.js'
import ap05 from './ap-05-formation.js'

export default {
  id: 'apprendre',
  slug: { fr: 'apprendre-et-former', en: 'learn-and-teach' },
  icon: 'graduation',
  label: { fr: 'Apprendre & former', en: 'Learn & teach' },
  summary: {
    fr: 'Comprendre une notion, réviser, s\'entraîner, concevoir une formation : apprendre à son rythme, pour de vrai.',
    en: 'Understand a concept, revise, practise, design a course: learn at your own pace, for real.'
  },
  roles,
  templates: [ap01, ap02, ap03, ap04, ap05]
}

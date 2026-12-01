import roles from './roles.js'
import cr01 from './cr-01-noms.js'
import cr02 from './cr-02-ideation.js'
import cr03 from './cr-03-slogans.js'
import cr04 from './cr-04-prompt-image.js'
import cr05 from './cr-05-logo.js'
import cr06 from './cr-06-script-video.js'

export default {
  id: 'creatif',
  slug: { fr: 'creatif', en: 'creative' },
  icon: 'sparkles',
  label: { fr: 'Créatif', en: 'Creative' },
  summary: {
    fr: 'Noms, idées, slogans, images et logos : explorer large, puis choisir.',
    en: 'Names, ideas, slogans, images and logos: explore widely, then choose.'
  },
  roles,
  templates: [cr01, cr02, cr03, cr04, cr05, cr06]
}

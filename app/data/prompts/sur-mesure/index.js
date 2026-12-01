/**
 * « Sur mesure » : pseudo-domaine hors de la liste des domaines (pas de section ni de filtre
 * à l'accueil). Il porte le prompt sur mesure, accessible depuis la carte de fin de liste,
 * le message « aucun résultat » et la page 404.
 */
import roles from './roles.js'
import surMesure from './sur-mesure.js'

export default {
  id: 'sur-mesure',
  slug: { fr: 'sur-mesure', en: 'custom' },
  icon: 'wand',
  label: { fr: 'Sur mesure', en: 'Custom' },
  href: '/#sur-mesure',
  roles,
  templates: [surMesure]
}

/**
 * Point d'entrée des données de prompts.
 * Ajouter un domaine = créer son dossier (roles.js + templates + index.js) et l'ajouter ici.
 */
import gestionProjet from './gestion-projet/index.js'
import vente from './vente/index.js'
import redaction from './redaction/index.js'
import creatif from './creatif/index.js'
import developpement from './developpement/index.js'
import evenementiel from './evenementiel/index.js'
import perso from './perso/index.js'
import carriere from './carriere/index.js'
import donnees from './donnees/index.js'
import apprendre from './apprendre/index.js'
import management from './management/index.js'
import surMesure from './sur-mesure/index.js'

export const DOMAINS = [
  redaction,
  gestionProjet,
  vente,
  management,
  creatif,
  developpement,
  donnees,
  evenementiel,
  carriere,
  apprendre,
  perso
  // Domaine à venir : { id, slug, icon, label, comingSoon: true, roles: {}, templates: [] } l'affiche « bientôt ».
]

/** Prompt sur mesure : hors de DOMAINS (ni section ni filtre à l'accueil), mais trouvé par getDomain / getTemplate. */
export const CUSTOM_DOMAIN = surMesure
export const CUSTOM_TEMPLATE = surMesure.templates[0]
const ALL_DOMAINS = [...DOMAINS, surMesure]

export function getDomain (id) {
  return ALL_DOMAINS.find(d => d.id === id)
}

/** Retrouve un template par id ; renvoie { template, domain } ou null. */
export function getTemplate (id) {
  for (const domain of ALL_DOMAINS) {
    const template = domain.templates.find(t => t.id === id)
    if (template) return { template, domain }
  }
  return null
}

/** Retrouve un template par slug localisé (pour les routes /fr/gestion-de-projet/planning-pert-gantt). */
export function getTemplateBySlug (domainSlug, templateSlug, locale = 'fr') {
  const domain = DOMAINS.find(d => d.slug[locale] === domainSlug)
  const template = domain?.templates.find(t => t.slug[locale] === templateSlug)
  return template ? { template, domain } : null
}

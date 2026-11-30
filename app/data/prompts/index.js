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

export const DOMAINS = [
  gestionProjet,
  vente,
  redaction,
  creatif,
  developpement,
  evenementiel,
  perso
  // Domaine à venir : { id, slug, icon, label, comingSoon: true, roles: {}, templates: [] } l'affiche « bientôt ».
]

export function getDomain (id) {
  return DOMAINS.find(d => d.id === id)
}

/** Retrouve un template par id ; renvoie { template, domain } ou null. */
export function getTemplate (id) {
  for (const domain of DOMAINS) {
    const template = domain.templates.find(t => t.id === id)
    if (template) return { template, domain }
  }
  return null
}

/** Retrouve un template par slug localisé (pour les routes /fr/gestion-de-projet/chemin-critique-pert). */
export function getTemplateBySlug (domainSlug, templateSlug, locale = 'fr') {
  const domain = DOMAINS.find(d => d.slug[locale] === domainSlug)
  const template = domain?.templates.find(t => t.slug[locale] === templateSlug)
  return template ? { template, domain } : null
}

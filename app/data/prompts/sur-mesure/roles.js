/**
 * Rôles proposés en suggestions du prompt sur mesure : tous les rôles du site.
 * Un rôle présent dans plusieurs domaines (ex. recruteur) n'apparaît qu'une fois.
 */
import redaction from '../redaction/roles.js'
import gestionProjet from '../gestion-projet/roles.js'
import vente from '../vente/roles.js'
import management from '../management/roles.js'
import creatif from '../creatif/roles.js'
import developpement from '../developpement/roles.js'
import donnees from '../donnees/roles.js'
import evenementiel from '../evenementiel/roles.js'
import carriere from '../carriere/roles.js'
import apprendre from '../apprendre/roles.js'
import perso from '../perso/roles.js'

const roles = {}
for (const library of [redaction, gestionProjet, vente, management, creatif, developpement, donnees, evenementiel, carriere, apprendre, perso]) {
  for (const [id, role] of Object.entries(library)) roles[id] ??= role
}

export default roles
export const ROLE_IDS = Object.keys(roles)

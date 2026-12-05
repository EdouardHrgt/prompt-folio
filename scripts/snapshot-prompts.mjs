/**
 * Test de non-régression des prompts : `npm run test:snapshot`
 *
 * Génère le prompt de chaque template pour un grand nombre de combinaisons
 * (langue × format × mode × périmètre × aperçu × sources × exemple) et compare
 * leur empreinte (SHA-1) à celle enregistrée dans scripts/snapshots/prompts.json.
 *
 *   node scripts/snapshot-prompts.mjs            → compare (échec si un prompt a changé)
 *   node scripts/snapshot-prompts.mjs --update   → enregistre les empreintes actuelles
 *
 * À lancer après toute modification du moteur ou des données : si un prompt change
 * sans que ce soit voulu, le test le signale.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { CUSTOM_TEMPLATE, DOMAINS } from '../app/data/prompts/index.js'
import { buildPrompt, getInitialValues } from '../app/utils/prompt-builder.js'

const FILE = new URL('./snapshots/prompts.json', import.meta.url)
const update = process.argv.includes('--update')

// Valeurs d'exemple : tous les champs de contexte remplis, pour exercer chaque bloc de données.
const SAMPLE = {
  'gp-01': { OBJECTIF: 'Refondre le site B2B', LIVRABLE: 'Site en production', PERIMETRE: 'Catalogue, panier.\nHors mobile.', ECHEANCE: '2027-03-15', BUDGET: '60 k€', EQUIPE: '3 devs', AUTRES_CONTRAINTES: 'Stack Vue' },
  'gp-02': { DATE_DEBUT: '2027-01-06', TACHES: [{ id: 'A', intitule: 'Cadrage', duree: 3, optimiste: 2, probable: 3, pessimiste: 5, predecesseurs: [] }, { id: 'B', intitule: 'Dev', duree: 10, optimiste: 8, probable: 10, pessimiste: 15, predecesseurs: ['A'] }] },
  'gp-03': { NOM_PROJET: 'CRM', EQUIPE: '1 développeur en solo', OBJECTIF_PROJET: 'Déployer le CRM', INDICATEURS: [{ axe: 'couts', libelle: 'Budget', prevu: '120', reel: '134', unite: 'k€', positif_si_hausse: false }], AUTRES_CHIFFRES: '4 agences', RETOURS: [{ type: 'difficulte', texte: 'Recette courte' }], PUBLIC: 'Comité de direction' },
  'gp-04': { OBJECTIF_PRESENTATION: 'Obtenir le go', PUBLIC: 'COMEX', CONTEXTE_PROBLEME: 'Commandes par email', SOLUTION: 'Portail', BENEFICES: '-30 % de délai', PLANNING: 'T1', BUDGET_RESSOURCES: '80 k€', EQUIPE: '4 pers.', RISQUES: 'Adoption', AUTRES_NOTES: 'RAS' },
  'vt-01': { NOM_OFFRE: 'Planif', OFFRE: 'Planning RH SaaS', PRIX: '9 €/mois', DIFFERENCIANTS: ['Hébergé en France'], INTERLOCUTEUR: 'DRH', TAILLE_CIBLE: 'eti', ENJEUX: 'Turnover', PREUVES: [{ type: 'chiffre', texte: '-30 % de temps' }], CONCURRENTS: ['Excel'], OBJECTIONS: ['Trop cher'] },
  'vt-02': { BESOIN: 'Visioconférence', VOLUME: '40 utilisateurs', HORIZON: '3', ELIMINATOIRES: ['Hébergement UE'], OFFRES: [{ nom: 'A', prix: '12 €', conditions: '12 mois', caracteristiques: 'SSO' }, { nom: 'B', prix: '10 €', conditions: '', caracteristiques: '' }], CRITERES: [{ critere: 'Prix', poids: 60 }, { critere: 'Sécurité', poids: 40 }], PUBLIC: 'DAF' },
  'vt-03': { OBJET: 'Renouvellement maintenance', AUTRE_PARTIE: 'Groupe Martin', RELATION: 'reguliere', OBJECTIF_NEGO: '48 k€', SEUIL: '42 k€', REPLI: 'Autre client', POINTS: [{ sujet: 'Prix', vise: '48 k€', cede: '3 %' }, { sujet: 'Paiement', vise: '30 j', cede: '' }], AUTRE_INFOS: 'Budget voté en mars' },
  'vt-04': { NOM_ARTICLE: 'Maison de ville', SURFACE: '95 m²', PIECES: '5 pièces', LOCALISATION: 'Nantes', DPE: 'C', ETAT: 'bon', DESCRIPTION: 'Séjour 35 m²', PRIX: '329 000 €', POINTS_FORTS: ['Jardin'], POINTS_FAIBLES: 'Pas de garage', CIBLE_ANNONCE: 'Famille avec enfants', SUPPORT: 'annonces' },
  'vt-05': { OBJECTIF_SEQ: 'rdv', NB_MESSAGES: 4, NOM_OFFRE: 'Planif', OFFRE: 'Planning RH', DIFFERENCIANTS: ['Hébergé en France'], INTERLOCUTEUR: 'DRH', TAILLE_CIBLE: 'eti', ENJEUX: 'Turnover', CONTEXTE_PROSPECT: 'Recrute 20 personnes', PREUVES: [{ type: 'chiffre', texte: '-30 %' }] },
  'rd-01': { TEXTE_SOURCE: 'Bonjour, suite a notre réunion je vous confirme le lancement.', LONGUEUR_CIBLE: '-50', TON_CIBLE: 'chaleureux', PUBLIC_CIBLE: 'Clients', A_PRESERVER: ['Planif'], TYPE_TEXTE: 'email', EXPLIQUER: true },
  'rd-02': { RELATION_DEST: 'client', DESTINATAIRE: 'Claire', FAITS: 'Livraison en retard de 2 semaines', ISSUE: 'Garder le client', A_PRESERVER_EMAIL: ['relation', 'calendrier'], ECHANGES: 'Où en est ma commande ?' },
  'rd-03': { REUNION_OBJET: 'Copil n° 3', REUNION_DATE: '2026-11-20', PARTICIPANTS: ['Léa (DSI)', 'Marc (DAF)'], QUESTION: 'Faut-il renouveler ?', MATIERE: 'Budget validé, Marc relance le fournisseur.', ACTIONS: true, PUBLIC: 'Direction' },
  'rd-04': { SUJET: 'Réunions en télétravail', MESSAGE_CLE: 'Pas d\'ordre du jour, pas de réunion', MATIERE_PUB: '-30 % de réunions en 2025', APPEL_ACTION: 'Télécharger le guide', MOTS_CLES: ['télétravail'], PUBLIC: 'Managers' },
  'rd-05': { ORGANISATION: 'Atelier Lumen', ANNONCE: 'Ouverture d\'un 2e site à Lyon le 1er avril', IMPACTS: 'Nouveaux horaires', PORTE_PAROLE: 'Claire Dubois, DG', IDEE_CITATION: 'Fierté', CONTACT_PRESSE: 'presse@lumen.fr', A_PROPOS: 'Studio fondé en 2010' },
  'cr-01': { DESCRIPTION_NOM: 'Covoiturage entre voisins', IMPRESSIONS: ['entraide'], STYLES_NOM: ['evocateur', 'invente'], LONGUEUR_NOM: 'court', A_EVITER_NOM: ['car'], NB_NOMS: 15 },
  'cr-02': { QUESTION_IDEES: 'Comment faire revenir nos clients le samedi ?', CONTRAINTES_IDEES: 'Budget 5 000 €', DEJA_ESSAYE: 'Promotions', METHODES: ['scamper', 'inversion'], NB_IDEES: 20, CRITERES_IDEES: ['impact', 'cout'] },
  'cr-03': { MARQUE_SLOGAN: 'Planif', DESCRIPTION_SLOGAN: 'Plannings en 10 minutes', CIBLE_SLOGAN: 'Responsables RH', BENEFICE: 'Du temps', REGISTRES: ['emotion', 'humour'], LONGUEUR_SLOGAN: '6', A_EVITER_SLOGAN: ['solution'] },
  'cr-04': { USAGE_IMAGE: 'reseaux', SUJET_IMAGE: 'Équipe dans un entrepôt lumineux', STYLE_IMAGE: 'photo', AMBIANCE: ['matin'], CADRAGE: 'plan-large', FORMAT_IMAGE: '4:5', TEXTE_IMAGE: 'Rejoignez-nous', A_EVITER_IMAGE: ['logos'] },
  'cr-05': { NOM_MARQUE: 'Atelier Lumen', ACTIVITE: 'Design d\'intérieur', CIBLE_LOGO: 'Professionnels', PERSONNALITE: ['chaleureuse'], CONCURRENTS_LOGO: ['Studio X'], TYPE_LOGO: ['symbole'], STYLE_LOGO: 'artisanal', COULEURS_AIMEES: ['terracotta'], COULEURS_EVITEES: ['rouge'], SUPPORTS_LOGO: ['site', 'enseigne'] },
  'dv-01': { CODE_REVUE: 'function total (items) {\n  return items.reduce((s, i) => s + i.price, 0)\n}', STACK: 'JavaScript', BUT_CODE: 'Total du panier', PRIORITES: ['bugs', 'securite'], CONVENTIONS: 'ESLint standard' },
  'dv-02': { ERREUR: 'TypeError: Cannot read properties of undefined', CODE_BUG: 'items.map(i => i.id)', STACK: 'Vue / Nuxt', ENVIRONNEMENT: 'Node 22', ATTENDU: 'La liste s\'affiche', DEJA_TENTE: 'Vider le cache' },
  'dv-03': { FONCTIONNALITE: 'Bouton Copier avec confirmation', STACK: 'Vue / Nuxt', CODE_EXISTANT: '<template><button /></template>', CONTRAINTES_DEV: ['sans-dependance', 'accessibilite'], TESTS: true, FRAMEWORK_TESTS: 'Vitest', CONVENTIONS: 'Composition API' },
  'dv-04': { BESOIN_PRODUIT: 'Suivre sa commande', UTILISATEURS: ['client connecté'], CONTEXTE_PRODUIT: 'Espace client existant', CONTRAINTES_PRODUIT: 'RGPD', ESTIMATION: true },
  'dv-06': { PRODUIT: 'Prise de rendez-vous kiné', UTILISATEURS_UI: 'Patients de 25 à 70 ans', ECRAN: 'Choix du créneau', CONTENU_UI: 'Calendrier, horaires', FRAMEWORK_UI: 'Vue + Tailwind', CHARTE: 'Bleu, Inter', INTERFACE: 'Page de paiement', PROBLEMES_UI: '40 % d\'abandon', GRILLE: ['nielsen', 'wcag'], OBJECTIF_USER: 'Premier rendez-vous en 2 minutes', DEPART_ARRIVEE: 'Google → SMS', CONTRAINTES_METIER: 'Compte obligatoire' },
  'dv-05': { NOM_PROJET: 'Promptfolio', DESCRIPTION_PROJET: 'Générateur de prompts', OPTIONS_ADR: 'SPA, SSR, SSG', STACK: 'Vue / Nuxt', STRUCTURE: 'app/\n  pages/', COMMANDES: 'npm install\nnpm run dev', LECTEUR: 'debutants' },
  'ev-01': { TYPE_EVENT: 'seminaire', FORMAT_EVENT: 'presentiel', DATE_EVENT: '2027-03-18', PARTICIPANTS_NB: 120, LIEU: 'Lyon', PUBLIC_EVENT: ['collaborateurs', 'clients'], OBJECTIF_EVENT: 'Fédérer', BUDGET_EVENT: '25 000 €', EQUIPE_ORGA: ['Julie (logistique)'], PRESTATAIRES: ['Traiteur'], POINTS_ATTENTION: ['pmr', 'eco'] },
  'ev-02': { TYPE_EVENT: 'seminaire', FORMAT_EVENT: 'presentiel', DATE_EVENT: '2027-03-18', PARTICIPANTS_NB: 120, LIEU: 'Lyon', PUBLIC_EVENT: ['collaborateurs', 'clients'], OBJECTIF_EVENT: 'Fédérer', BUDGET_EVENT: '25 000 €', MESSAGE_EVENT: 'Ensemble', VALEURS: ['audace'], AMBIANCES: ['festive'], CONTRAINTES_EVENT: 'Fin à 22 h' },
  'ev-03': { TYPE_EVENT: 'seminaire', FORMAT_EVENT: 'presentiel', DATE_EVENT: '2027-03-18', PARTICIPANTS_NB: 120, LIEU: 'Lyon', PUBLIC_EVENT: ['collaborateurs', 'clients'], OBJECTIF_EVENT: 'Fédérer', BUDGET_EVENT: '25 000 €', HORAIRES: '8 h 30 – 17 h 30', SALLES: ['Plénière'], PROGRAMME: [{ heure: '09:00', sequence: 'Accueil', intervenant: '', technique: '' }, { heure: '09:30', sequence: 'Ouverture', intervenant: 'DG', technique: 'Micro' }], EQUIPE_SUR_PLACE: ['Karim (technique)'] },
  'ev-04': { TYPE_EVENT: 'seminaire', FORMAT_EVENT: 'presentiel', DATE_EVENT: '2027-03-18', PARTICIPANTS_NB: 120, LIEU: 'Lyon', PUBLIC_EVENT: ['collaborateurs', 'clients'], OBJECTIF_EVENT: 'Fédérer', BUDGET_EVENT: '25 000 €', MESSAGES: ['invitation', 'rappel', 'remerciement'], INFOS_PRATIQUES: 'Métro Bellecour', LIEN_INSCRIPTION: 'https://exemple.fr', DATE_LIMITE: '2027-03-01', SIGNATAIRE: 'Claire' },
  'ev-05': { TYPE_EVENT: 'seminaire', FORMAT_EVENT: 'presentiel', DATE_EVENT: '2027-03-18', PARTICIPANTS_NB: 120, LIEU: 'Lyon', PUBLIC_EVENT: ['collaborateurs', 'clients'], OBJECTIF_EVENT: 'Fédérer', BUDGET_EVENT: '25 000 €', ASPECTS: ['contenu', 'lieu'], NB_QUESTIONS: '5', INDICATEURS_EVENT: [{ indicateur: 'Présents', prevu: '120', reel: '104' }], VERBATIMS: 'Super journée' },
  'pe-01': { POUR_QUI: 'Léa, 7 ans', DATE_FETE: '2027-05-15', ADULTES: 6, ENFANTS: 10, AGES_ENFANTS: '6 à 8 ans', GOUTS: ['dinosaures'], THEME: 'Jurassique', ALLERGIES: ['arachide'], BUDGET_PERSO: '150 €' },
  'pe-02': { ADULTES: 10, ENFANTS: 2, AGES_ENFANTS: '4 et 9 ans', INVITES: ['Mamie Jo', 'Paul'], CONTRAINTES_REPAS: 'Un seul four', ALLERGIES: ['sans-gluten'], BUDGET_PERSO: '120 €' },
  'pe-03': { PLAT: 'Lasagnes aux légumes', INGREDIENTS: ['courgettes', 'œufs'], OCCASION_MENU: 'Dîner d\'automne', ADULTES: 4, ENFANTS: 2, ALLERGIES: ['sans-lactose'], A_EVITER_CUISINE: ['coriandre'] },
  'pe-04': { DESTINATION: 'Bretagne sud', DATES: 'du 12 au 19 juillet', VILLE: 'Lyon', ADULTES: 2, ENFANTS: 1, AGES_ENFANTS: '5 ans', INTERETS: ['nature', 'plage'], HEBERGEMENT: 'location', BUDGET_PERSO: '1 500 €' },
  'pe-05': { DESTINATAIRE_CADEAU: 'Mon père, 62 ans', OCCASION_CADEAU: 'Retraite', AIME: ['jardinage'], A_DEJA: ['sécateur'], BUDGET_PERSO: '50 à 80 €', TYPE_CADEAU: ['experience'] },
  'ca-01': { POSTE_VISE: 'Cheffe de projet', CV_ACTUEL: 'Chargée de projet web (2021-2025)', OFFRE_EMPLOI: 'Cheffe de projet digital', SECTEUR_CA: 'E-commerce', NIVEAU_CA: 'confirme' },
  'ca-02': { POSTE_VISE: 'Cheffe de projet', ENTREPRISE_CA: 'Atelier Lumen', POURQUOI: 'Leur projet éducatif', REALISATIONS: [{ texte: '+25 % de conversion' }], PARCOURS: '5 ans en agence', OFFRE_EMPLOI: 'Cheffe de projet digital' },
  'ca-03': { POSTE_VISE: 'Cheffe de projet', ENTREPRISE_CA: 'Atelier Lumen', PARCOURS: '5 ans en agence', OFFRE_EMPLOI: 'Cheffe de projet digital', INQUIETUDES: 'Trou de 8 mois' },
  'ca-04': { POSTE_VISE: 'Cheffe de projet', LIEU_SAL: 'Lyon', SALAIRE_ACTUEL: 42000, SALAIRE_PROPOSE: 45000, OBJECTIF_SAL: 52000, MINIMUM_SAL: 48000, ARGUMENTS_SAL: [{ texte: 'Offre concurrente' }], AVANTAGES: ['teletravail'], CONTEXTE_SAL: 'Bons résultats' },
  'ca-05': { POSTE_VISE: 'Consultante UX', SECTEUR_CA: 'PME', PROFIL_ACTUEL: 'Titre : UX designer', MOTS_CLES_LI: ['UX design'] },
  'dt-01': { BESOIN_FORMULE: 'Total des ventes de mars', CIBLE_FORMULE: 'F2', STRUCTURE: [{ colonne: 'A', nom: 'Date', type: 'date', exemple: '15/03/2026' }], EXTRAIT: 'Date;Montant\n15/03/2026;1250', FORMULE_ACTUELLE: '=SOMME.SI(A:A;"mars";C:C)', ERREUR_FORMULE: '#VALEUR!' },
  'dt-02': { AUTOMATISATION: 'Archiver les lignes payées', STRUCTURE: [{ colonne: 'A', nom: 'Statut', type: 'texte', exemple: 'payé' }], EXTRAIT: 'Statut\npayé' },
  'dt-03': { QUESTIONS_DONNEES: 'Quelle région progresse ?', STRUCTURE: [{ colonne: 'A', nom: 'Région', type: 'texte', exemple: 'Nord' }], EXTRAIT: 'Région;Montant\nNord;1250' },
  'dt-04': { OBJECTIF_CLASSEUR: 'Suivre les ventes', INDICATEURS: ['CA'], SOURCES_DONNEES: 'Export CSV', STRUCTURE: [{ colonne: 'A', nom: 'Date', type: 'date', exemple: '' }] },
  'dt-05': { MOTEUR_SQL: 'PostgreSQL', SCHEMA_SQL: 'CREATE TABLE t (id INT);', BESOIN_SQL: 'CA par client', REQUETE_ACTUELLE: 'SELECT * FROM t;', VOLUME_SQL: 'gros' },
  'dt-06': { PROBLEMES_DONNEES: ['doublons', 'dates'], PROBLEMES_AUTRES: 'Colonne B', STRUCTURE: [{ colonne: 'B', nom: 'Date', type: 'date', exemple: '' }], EXTRAIT: 'Date\n15/03/2026' },
  'ap-01': { SUJET_APP: 'La variance', BLOCAGE: 'n−1', ACQUIS: 'La moyenne', APPROCHES: ['analogie', 'metier'], METIER: 'boulangère', CONTEXTE_APP: 'superieur', CLASSE: 'Licence 1' },
  'ap-02': { OBJECTIF_REVISION: 'Partiel', DATE_EXAMEN: '2027-01-20', TEMPS_DISPO: '1 h par jour', DATE_DEBUT_REV: '2026-12-01', PROGRAMME: 'Chapitres 1 à 6', POINTS_FAIBLES: 'Chapitre 4' },
  'ap-03': { SUJET_APP: 'Chapitre 3', COURS: 'La photosynthèse…' },
  'ap-04': { SUJET_APP: 'Les fractions', CONTEXTE_APP: 'scolaire', CLASSE: '5e', COURS: 'Fractions simples' },
  'ap-05': { SUJET_FORMATION: 'Entretien de découverte', PUBLIC_FORMATION: '12 commerciaux', DUREE_FORMATION: '1 journée', OBJECTIFS_PEDA: [{ texte: 'Poser des questions ouvertes' }], CONTRAINTES_FORMATION: 'Une salle' },
  'mr-01': { POSTE_MR: 'Développeur', MISSIONS: 'API', COMPETENCES_REQUISES: ['Node.js'], COMPETENCES_SOUHAITEES: ['Docker'], CONDITIONS: 'CDI, 45 k€', ATTRAITS: 'Équipe soudée', PROCESSUS: '2 entretiens', TAILLE_ENTREPRISE: 'pme' },
  'mr-02': { POSTE_MR: 'Technicien', OBJECTIFS_ANNEE: [{ objectif: 'Délai 4 h', resultat: '5 h', commentaire: 'Pic en mars' }], POINTS_FORTS: 'Fiable', POINTS_AMELIORER: 'Documentation', SOUHAITS: 'Formation réseau', SUJETS_SENSIBLES: 'Augmentation' },
  'mr-03': { SITUATION_MR: 'Retards', OBJECTIF_RETOUR: 'Rendu le vendredi', ANTECEDENTS: 'Oui' },
  'mr-04': { POSTE_MR: 'Chargée de clientèle', DATE_ARRIVEE: '2027-01-04', EQUIPE_OUTILS: 'CRM, 5 collègues' },
  'mr-05': { SUJET_REUNION: 'Choisir le prestataire', PARTICIPANTS_REUNION: '6 personnes', DUREE_REUNION: '45 min', POINTS_REUNION: '3 devis' },
  'mr-06': { POSTE_MR: 'Chargé de clientèle', COMPETENCES_CLES: ['Écoute'], CANDIDATS: [{ nom: 'A', notes: 'Bien' }, { nom: 'B', notes: 'Moyen' }] },
  'vt-06': { CLIENT_CONTEXTE: 'PME', SOLUTION: 'Logiciel', LIGNES_PRIX: [{ prestation: 'Licence', quantite: '10', prix: '1 200 €', option: false }], PREUVES: [{ type: 'chiffre', texte: '+20 % de devis signés' }], CAHIER_CHARGES: 'Exigence 1', ECHEANCE_REPONSE: '2027-02-01', VALIDITE_OFFRE: '60 jours' },
  'gp-05': { NOM_PROJET: 'Refonte', OBJECTIF: 'Nouveau site', PERIMETRE: 'Site et back-office', ECHEANCE: '2027-06-30', BUDGET: '80 k€', EQUIPE: '4 personnes', CONTRAINTES_RISQUES: 'Prestataire unique', RISQUES_CONNUS: [{ risque: 'Retard', cause: 'Équipe', consequence: 'Décalage' }] },
  'cr-06': { SUJET_VIDEO: 'Vélo électrique', PUBLIC_VIDEO: 'Citadins', DUREE_VIDEO: '45 s', MOYENS_VIDEO: ['voix-off'], CTA_VIDEO: 'Essai' },
  'pe-07': { DESTINATAIRE_COURRIER: 'Opérateur', SITUATION_COURRIER: 'Double facturation', DEMANDE_COURRIER: 'Remboursement', PIECES_JOINTES: ['Facture'] },
  'sur-mesure': { OBJECTIF_SM: 'Un plan pour réduire les retours clients', CONTEXTE_SM: 'Boutique en ligne', MATIERE: [{ titre: 'Motifs', contenu: 'Taille 45 %' }], ETAPES: [{ texte: 'identifier les causes' }], CRITERES: ['chiffré'], A_EVITER: ['jargon'], PROMPT_EXISTANT: 'Écris un post LinkedIn.', PROBLEMES_PROMPT: 'Trop générique' },
  'pe-06': { DATE_DEMENAGEMENT: '2027-07-01', DEPART: 'T3 Lille', ARRIVEE: 'Maison Nantes', ADULTES: 2, ENFANTS: 1, AGES_ENFANTS: '8 ans', ANIMAUX: ['un chat'], STATUT: 'locataire', CHANGEMENT_VILLE: true }
}
const VARIANTS = {
  'gp-01': ['GRANULARITE', ['macro', 'standard', 'fine']],
  'gp-02': ['ESTIMATION', ['simple', 'trois-points']],
  'vt-01': ['CANAL', ['decouverte', 'email', 'ao']],
  'vt-03': ['POSITION', [
    'vendeur', 'acheteur',
    // Intermédiaire : chaque partie représentée, avec et sans métier
    ...['vendeur', 'acheteur', 'deux'].map(REPRESENTE => ({ POSITION: 'intermediaire', REPRESENTE, METIER_INTER: 'agent immobilier' })),
    { POSITION: 'intermediaire', REPRESENTE: 'deux', METIER_INTER: '' }
  ]],
  'vt-04': ['TYPE_ANNONCE', ['immobilier', 'produit', 'service', 'occasion']],
  'vt-05': ['CANAL_SEQ', ['email', 'linkedin', 'mixte']],
  'rd-01': ['OBJECTIFS_REECRITURE', [['corriger'], ['raccourcir', 'ton'], ['clarifier', 'public', 'traduire']]],
  'rd-02': ['SITUATION', ['refuser', 'relancer', 'mauvaise-nouvelle', 'desaccord', 'recadrer', 'excuser', 'reclamer', 'faveur']],
  'rd-03': ['TYPE_SYNTHESE', ['compte-rendu', 'synthese']],
  // Une variante peut aussi être un objet de plusieurs valeurs (ici le type de publication et le réseau).
  'rd-04': ['TYPE_PUBLI', [...['linkedin', 'instagram', 'facebook', 'x', 'threads'].map(RESEAU => ({ TYPE_PUBLI: 'post', RESEAU })), 'article', 'newsletter']],
  'rd-05': ['TYPE_COMM', ['interne', 'presse']],
  'cr-01': ['MARCHE', ['france', 'international']],
  'cr-03': ['USAGE_SLOGAN', ['signature', 'email', 'accueil']],
  'cr-04': ['OUTIL_IMAGE', ['inconnu', 'midjourney', 'chatgpt', 'gemini', 'firefly', 'ideogram', 'stable-diffusion']],
  'cr-05': ['OUTIL_IMAGE', ['midjourney', 'ideogram', 'chatgpt']],
  'dv-01': ['EXIGENCE', ['bienveillant', 'standard', 'strict']],
  'dv-02': ['FREQUENCE', ['toujours', 'parfois']],
  'dv-03': ['EXPLICATION', ['commente', 'code-seul', 'pas-a-pas']],
  'dv-04': ['FORMAT_CRITERES', ['gherkin', 'liste']],
  'dv-06': ['DEMARCHE_UI', [...['html', 'framework', 'wireframe'].map(LIVRABLE_UI => ({ DEMARCHE_UI: 'creer', LIVRABLE_UI })), 'auditer', 'parcours']],
  'dv-05': ['TYPE_DOC', ['readme', 'api', 'installation', 'architecture', 'adr']],
  'ev-01': ['FORMAT_EVENT', ['presentiel', 'hybride']],
  'ev-04': ['CANAL_EVENT', ['email', 'reseaux']],
  'ev-05': ['BILAN_MODE', ['questionnaire', 'analyse']],
  'pe-01': ['OCCASION', ['anniversaire-enfant', 'cremaillere']],
  'pe-02': ['FORMULE', ['tout', 'partage']],
  'pe-03': ['DEPART', ['plat', 'frigo', 'menu']],
  'ca-01': ['OBJECTIF_CV', ['adapter', 'ameliorer']],
  'ca-02': ['TYPE_LETTRE', ['offre', 'spontanee', 'mail']],
  'ca-03': ['MODE_PREP', ['fiche', 'simulation']],
  'ca-04': ['SITUATION_SAL', ['nouveau', 'augmentation', 'promotion']],
  'ca-05': ['OBJECTIF_LI', ['emploi', 'chasse', 'freelance', 'visibilite']],
  'dt-01': ['OUTIL', [...['recent', 'ancien'].map(VERSION_EXCEL => ({ OUTIL: 'excel', VERSION_EXCEL })), 'sheets', 'calc']],
  'dt-02': ['LANGAGE_MACRO', ['vba', 'apps-script', 'office-scripts', 'python']],
  'dt-03': ['APPROCHE', ['analyser', 'guider']],
  'dt-04': ['TYPE_CLASSEUR', ['dashboard', 'modele']],
  'dt-05': ['VOLUME_SQL', ['petit', 'moyen', 'gros']],
  'dt-06': ['METHODE_NETTOYAGE', ['formules', 'outils', 'script']],
  'ap-01': ['NIVEAU_APP', ['decouverte', 'avance']],
  'ap-02': ['NIVEAU_APP', ['debutant', 'avance']],
  'ap-03': ['TYPE_REVISION', ['quiz', 'flashcards', 'fiche']],
  'ap-04': ['MODE_TUTEUR', ['questions', 'socratique', 'exercices']],
  'ap-05': ['FORMAT_FORMATION', ['presentiel', 'elearning']],
  'mr-01': ['LIVRABLE_MR', ['fiche', 'annonce', 'les-deux']],
  'mr-02': ['TYPE_ENTRETIEN_MR', [...['manager', 'collaborateur'].flatMap(COTE => ['annuel', 'professionnel'].map(TYPE_ENTRETIEN_MR => ({ TYPE_ENTRETIEN_MR, COTE })))]],
  'mr-03': ['RELATION_MR', ['collaborateur', 'pair', 'manager']],
  'mr-04': ['MODE_TRAVAIL', ['site', 'distance']],
  'mr-05': ['OBJECTIF_REUNION', ['decider', 'informer', 'idees']],
  'mr-06': ['MODE_EVAL', ['grille', 'comparer']],
  'vt-06': ['TYPE_PROPOSITION', ['proposition', 'appel-offres']],
  'gp-05': ['MODE', ['FACTUEL', 'MIXTE']],
  'cr-06': ['FORMAT_VIDEO', ['short', 'youtube', 'tutoriel']],
  'pe-07': ['TYPE_COURRIER', [...['recommande', 'mail'].map(ENVOI => ({ TYPE_COURRIER: 'reclamation', ENVOI })), 'resiliation', 'contestation', 'demande']],
  'pe-06': ['FORMULE_DEMENAGEMENT', ['demenageurs', 'amis']],
  // Sur mesure : chaque type de résultat, rôle libre / de la liste / vide, étapes ou non, puis le mode « améliorer ».
  'sur-mesure': ['TYPE_RESULTAT', [
    ...['', 'rediger', 'analyser', 'organiser', 'imaginer', 'convaincre', 'coder'].map(TYPE_RESULTAT => ({ DEMARCHE: 'zero', TYPE_RESULTAT, ROLE: 'nutritionniste du sport' })),
    { DEMARCHE: 'zero', TYPE_RESULTAT: '', ROLE: 'manager', ETAPES: [], QUESTIONS_DABORD: true },
    { DEMARCHE: 'zero', TYPE_RESULTAT: '', ROLE: '', MATIERE: [], CRITERES: [], A_EVITER: [] },
    { DEMARCHE: 'ameliorer', IA_CIBLE: 'toutes', ROLE: 'manager' },
    { DEMARCHE: 'ameliorer', IA_CIBLE: 'claude', PROBLEMES_PROMPT: '', QUESTIONS_DABORD: true }
  ]]
}
const SOURCES = [
  { type: 'lien', titre: 'Note', url: 'https://exemple.com', usage: 'contexte', note: 'v2' },
  { type: 'texte', titre: 'CR', texte: 'Dépassement lié aux données.', usage: 'reference', note: '' },
  { type: 'document', titre: 'Devis', fichier: 'devis.pdf', usage: 'reference', note: '' }
]

const sha = s => createHash('sha1').update(s).digest('hex')
const current = {}
const prompts = {} // textes complets (option --dump)

for (const template of [...DOMAINS.flatMap(d => d.templates), CUSTOM_TEMPLATE]) {
  // Choix qui changent la structure du prompt : une valeur testée par combinaison.
  const [variantKey, variantValues] = VARIANTS[template.id] ?? [null, [null]]
  for (const locale of ['fr', 'en']) {
    for (const FORMAT of template.formats) {
      for (const MODE of template.modes) {
        for (const INFOS of ['ferme', 'standard', 'web']) {
          for (const PREVIEW of [false, true]) {
            for (const withSources of [false, true]) {
              for (const variant of variantValues) {
                  const values = {
                    ...getInitialValues(template, locale),
                    ...SAMPLE[template.id],
                    FORMAT, MODE, INFOS, PREVIEW,
                    SOURCES: withSources ? SOURCES : [],
                    CITATIONS: withSources,
                    EXEMPLE: withSources ? 'Exemple de rendu' : '',
                    SECTEUR: withSources ? 'industrie' : '',
                    POSTURE: withSources ? 'challenger' : 'expert',
                    LANGUE: withSources ? (locale === 'fr' ? 'en' : 'fr') : locale, // langue de réponse croisée
                    ...(variant && (typeof variant === 'object' && !Array.isArray(variant) ? variant : { [variantKey]: variant })),
                    // Champs facultatifs vidés une fois sur deux (VT) pour couvrir les étapes conditionnelles.
                    ...(!withSources && template.id === 'vt-01' && { OBJECTIONS: [] }),
                    ...(withSources && template.id === 'vt-01' && { TYPE_CLIENT: 'b2c', PROFIL_CLIENT: 'Jeune couple' }), // particulier : profil au lieu de fonction et taille
                    ...(!withSources && template.id === 'vt-02' && { CRITERES: [], ELIMINATOIRES: [] }),
                    ...(withSources && template.id === 'vt-02' && { HORIZON: 'autre', HORIZON_AUTRE: '20 ans', CATEGORIE: 'credit' }), // durée libre, type crédit
                    ...(!withSources && template.id === 'vt-03' && { SEUIL: '', POINTS: [] }),
                    ...(!withSources && template.id === 'vt-04' && { POINTS_FAIBLES: '', SUPPORT: 'vitrine' }),
                    ...(withSources && template.id === 'vt-05' && { TYPE_CLIENT: 'b2c', PROFIL_CLIENT: 'Famille avec enfants' }),
                    ...(!withSources && template.id === 'rd-01' && { EXPLIQUER: false, A_PRESERVER: [], TYPE_TEXTE: '' }),
                    ...(!withSources && template.id === 'rd-02' && { ECHANGES: '', RELATION_DEST: 'superieur' }),
                    ...(!withSources && template.id === 'rd-03' && { ACTIONS: false, QUESTION: '' }),
                    ...(!withSources && template.id === 'rd-04' && { MOTS_CLES: [], APPEL_ACTION: '' }),
                    ...(!withSources && template.id === 'rd-05' && { PORTE_PAROLE: '', NATURE: 'sensible' }),
                    ...(!withSources && template.id === 'cr-01' && { STYLES_NOM: [], A_EVITER_NOM: [], LONGUEUR_NOM: 'libre' }),
                    ...(!withSources && template.id === 'cr-02' && { METHODES: [], DEJA_ESSAYE: '' }),
                    ...(!withSources && template.id === 'cr-03' && { REGISTRES: [], LONGUEUR_SLOGAN: 'libre' }),
                    ...(!withSources && template.id === 'cr-04' && { TEXTE_IMAGE: '', A_EVITER_IMAGE: [] }),
                    ...(!withSources && template.id === 'cr-05' && { SUPPORTS_LOGO: [], COULEURS_EVITEES: [], CONCURRENTS_LOGO: [] }),
                    ...(!withSources && template.id === 'dv-01' && { CONVENTIONS: '' }),
                    ...(!withSources && template.id === 'dv-02' && { DEJA_TENTE: '', CODE_BUG: '' }),
                    ...(!withSources && template.id === 'dv-03' && { TESTS: false, CODE_EXISTANT: '', CONTRAINTES_DEV: [] }),
                    ...(!withSources && template.id === 'dv-04' && { ESTIMATION: false, DECOUPAGE: 'stories' }),
                    ...(!withSources && template.id === 'dv-05' && { LECTEUR: 'contributeurs', COMMANDES: '' }),
                    ...(!withSources && template.id === 'ev-01' && { BUDGET_EVENT: '', DATE_EVENT: '', POINTS_ATTENTION: [] }),
                    ...(!withSources && template.id === 'ev-02' && { CONTRAINTES_EVENT: '', AMBIANCES: [] }),
                    ...(!withSources && template.id === 'ev-03' && { EQUIPE_SUR_PLACE: [] }),
                    ...(!withSources && template.id === 'ev-04' && { DATE_EVENT: '', SIGNATAIRE: '', PUBLIC_EVENT: ['clients'] }),
                    ...(!withSources && template.id === 'ev-05' && { VERBATIMS: '' }),
                    ...(!withSources && template.id === 'pe-01' && { THEME: '', ENFANTS: 0, ALLERGIES: [] }),
                    ...(!withSources && template.id === 'pe-02' && { INVITES: [], ALLERGIES: [] }),
                    ...(!withSources && template.id === 'pe-03' && { ENFANTS: 0, TEMPS: 'libre' }),
                    ...(!withSources && template.id === 'pe-04' && { DESTINATION: '', ENFANTS: 0 }),
                    ...(!withSources && template.id === 'pe-05' && { TYPE_CADEAU: [], A_DEJA: [] }),
                    ...(!withSources && template.id === 'pe-06' && { ANIMAUX: [], ENFANTS: 0, CHANGEMENT_VILLE: false, STATUT: 'proprietaire' })
                  }
                  const key = [template.id, locale, FORMAT, MODE, INFOS, PREVIEW ? 'preview' : '-', withSources ? 'sources' : '-', variant && typeof variant === 'object' && !Array.isArray(variant) ? Object.values(variant).map(v => (Array.isArray(v) ? v.length : v)).join('+') : variant].filter(Boolean).join('|')
                  const prompt = buildPrompt(template, values, { locale })
                  current[key] = sha(prompt)
                  prompts[key] = prompt
              }
            }
          }
        }
      }
    }
  }
}

const dumpIndex = process.argv.indexOf('--dump')
if (dumpIndex > 0) writeFileSync(process.argv[dumpIndex + 1], JSON.stringify(prompts))

const count = Object.keys(current).length
if (update || !existsSync(FILE)) {
  mkdirSync(new URL('./snapshots/', import.meta.url), { recursive: true })
  writeFileSync(FILE, JSON.stringify(current, null, 1) + '\n')
  console.log(`${count} empreintes enregistrées.`)
} else {
  const saved = JSON.parse(readFileSync(FILE, 'utf8'))
  const changed = Object.keys({ ...saved, ...current }).filter(k => saved[k] !== current[k])
  if (changed.length) {
    console.log(`✗ ${changed.length} prompt(s) différent(s) sur ${count} :`)
    changed.slice(0, 20).forEach(k => console.log('  ', k, saved[k] ? '' : '(nouvelle combinaison)', current[k] ? '' : '(combinaison disparue)'))
    process.exit(1)
  }
  console.log(`✓ ${count} prompts identiques à l'instantané.`)
}

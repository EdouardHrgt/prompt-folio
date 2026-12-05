/**
 * Test du moteur de prompts, sans Nuxt : `node scripts/test-prompts.mjs`
 * Génère des prompts d'exemple (FR + EN) dans scripts/output/ et vérifie la validation.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { DOMAINS } from '../app/data/prompts/index.js'
import { buildPrompt, validatePrompt, getInitialValues, getFormSteps, createItem, promptStats, fieldText, isFieldVisible } from '../app/utils/prompt-builder.js'

const out = new URL('./output/', import.meta.url)
mkdirSync(out, { recursive: true })

let failures = 0
const check = (cond, label) => {
  if (!cond) { failures++; console.log('  ✗', label) } else console.log('  ✓', label)
}

const tpl = id => DOMAINS.find(d => d.id === 'gestion-projet').templates.find(t => t.id === id)

const CASES = {
  'gp-01': {
    OBJECTIF: 'Refondre le site e-commerce B2B et ajouter le paiement en ligne',
    LIVRABLE: 'Site en production',
    PERIMETRE: 'Inclus : catalogue, panier, paiement CB.\nExclu : application mobile.',
    ECHEANCE: '2027-03-15',
    EQUIPE: '3 développeurs, 1 designer',
    SECTEUR: 'retail',
    FORMAT: 'CSV'
  },
  'gp-02': {
    ESTIMATION: 'trois-points',
    DATE_DEBUT: '2027-01-06',
    TACHES: [
      { id: 'A', intitule: 'Cadrage', optimiste: 2, probable: 3, pessimiste: 5, predecesseurs: [] },
      { id: 'B', intitule: 'Maquettes', optimiste: 3, probable: 5, pessimiste: 8, predecesseurs: ['A'] },
      { id: 'C', intitule: 'Développement', optimiste: 8, probable: 10, pessimiste: 15, predecesseurs: ['B'] },
      { id: 'D', intitule: 'Recette', optimiste: 2, probable: 3, pessimiste: 4, predecesseurs: ['C'] }
    ],
    POSTURE: 'pedagogue'
  },
  'gp-03': {
    NOM_PROJET: 'Déploiement CRM — 4 agences',
    INDICATEURS: [
      { axe: 'couts', libelle: 'Budget total', prevu: '120', reel: '134', unite: 'k€', positif_si_hausse: false },
      { axe: 'kpi', libelle: 'Taux d\'adoption', prevu: '80', reel: '86', unite: '%', positif_si_hausse: true }
    ],
    RETOURS: [{ type: 'difficulte', texte: 'Recette trop courte' }],
    PUBLIC: 'Comité de direction',
    SOURCES: [
      { type: 'texte', titre: 'Compte rendu du comité de clôture', texte: 'Le comité note un dépassement lié à la reprise des données.', usage: 'reference', note: '' },
      { type: 'lien', titre: 'Note de cadrage', url: 'https://intranet.exemple.fr/cadrage', usage: 'contexte', note: '' }
    ],
    FORMAT: 'SLIDES'
  },
  'gp-04': {
    OBJECTIF_PRESENTATION: 'Obtenir le go et 80 k€ de budget',
    PUBLIC: 'COMEX, sensible au ROI',
    CONTEXTE_PROBLEME: 'Les commandes B2B passent encore par email.',
    SOLUTION: 'Portail de commande en ligne',
    MODE: 'CREATIF',
    AUDACE: 4,
    INFOS: 'web',
    PREVIEW: false,
    EXEMPLE: 'Slide 1 — Nous perdons 2 jours par commande\n• …'
  },
  'vt-01': {
    CANAL: 'email',
    NOM_OFFRE: 'Planif\'RH',
    OFFRE: 'Logiciel SaaS de planning des équipes postées, avec application mobile.',
    PRIX: '9 € / utilisateur / mois',
    DIFFERENCIANTS: ['Hébergé en France', 'Mise en route en 1 semaine'],
    INTERLOCUTEUR: 'DRH',
    TAILLE_CIBLE: 'eti',
    ENJEUX: 'Turnover élevé, plannings sur Excel.',
    PREUVES: [{ type: 'chiffre', texte: '−30 % de temps de planification chez Transports Martin' }],
    CONCURRENTS: ['Excel'],
    OBJECTIONS: ['Trop cher']
  },
  'vt-02': {
    BESOIN: 'Outil de visioconférence pour remplacer 3 abonnements',
    VOLUME: '40 utilisateurs',
    ELIMINATOIRES: ['Hébergement UE'],
    OFFRES: [
      { nom: 'Fournisseur A', prix: '12 € / utilisateur / mois', conditions: 'Engagement 12 mois', caracteristiques: 'SSO, enregistrement' },
      { nom: 'Fournisseur B', prix: '450 € / mois', conditions: '', caracteristiques: '' }
    ],
    CRITERES: [{ critere: 'Prix', poids: 40 }, { critere: 'Sécurité', poids: 35 }, { critere: 'Support', poids: 25 }],
    FORMAT: 'JSON'
  },
  'vt-03': {
    POSITION: 'acheteur',
    OBJET: 'Renouvellement du contrat de maintenance pour 3 ans',
    AUTRE_PARTIE: 'TechServices, commercial grands comptes',
    RELATION: 'reguliere',
    OBJECTIF_NEGO: '40 000 € sur 3 ans, interventions sous 4 h',
    SEUIL: '46 000 €',
    REPLI: 'Deux autres prestataires consultés, offre à 44 000 €',
    POINTS: [{ sujet: 'Prix', vise: '40 000 €', cede: 'jusqu\'à 44 000 €' }, { sujet: 'Durée', vise: '3 ans', cede: '4 ans' }],
    AUTRE_INFOS: 'Ils veulent sécuriser le chiffre d\'affaires avant leur clôture annuelle en juin.'
  },
  'vt-04': {
    TYPE_ANNONCE: 'immobilier',
    NOM_ARTICLE: 'Maison de ville avec jardin',
    SURFACE: '95 m², terrain de 300 m²',
    PIECES: '5 pièces dont 3 chambres',
    LOCALISATION: 'Nantes, quartier Saint-Félix',
    DPE: 'C',
    DESCRIPTION: 'Séjour traversant de 35 m², cuisine refaite en 2023, cellier.',
    PRIX: '329 000 € honoraires inclus',
    POINTS_FORTS: ['Écoles à pied', 'Tram à 300 m'],
    POINTS_FAIBLES: 'Pas de garage, salle de bains à rafraîchir.',
    CIBLE_ANNONCE: 'Famille avec enfants'
  },
  'vt-05': {
    CANAL_SEQ: 'mixte',
    OBJECTIF_SEQ: 'demo',
    NB_MESSAGES: 5,
    NOM_OFFRE: 'Planif\'RH',
    OFFRE: 'Logiciel SaaS de planning des équipes postées.',
    INTERLOCUTEUR: 'DRH',
    ENJEUX: 'Turnover élevé.',
    CONTEXTE_PROSPECT: 'Annonce l\'ouverture d\'un 3e entrepôt et recrute 40 préparateurs.',
    PREUVES: [{ type: 'chiffre', texte: '−30 % de temps de planification chez Transports Martin' }],
    FORMAT: 'CSV'
  },
  'rd-01': {
    TEXTE_SOURCE: 'Bonjour, suite a notre réunion de mardi je vous confirme que le projet Planif\'RH demarrera le 3 mars, sous réserve de validation du budget de 45 000 €.',
    OBJECTIFS_REECRITURE: ['corriger', 'raccourcir', 'ton'],
    LONGUEUR_CIBLE: '-25',
    TON_CIBLE: 'chaleureux',
    A_PRESERVER: ['Planif\'RH', '45 000 €'],
    TYPE_TEXTE: 'email'
  },
  'rd-02': {
    SITUATION: 'mauvaise-nouvelle',
    RELATION_DEST: 'client',
    DESTINATAIRE: 'Claire Martin, directrice des opérations',
    FAITS: 'La livraison prévue le 1er mars aura 2 semaines de retard à cause d\'une pénurie de composants chez notre fournisseur.',
    ISSUE: 'Faire accepter le nouveau délai du 15 mars sans perdre le client.',
    A_PRESERVER_EMAIL: ['relation', 'credibilite'],
    ECHANGES: 'Pouvez-vous me confirmer la date de livraison ? Nous avons calé notre lancement dessus.'
  },
  'rd-03': {
    TYPE_SYNTHESE: 'compte-rendu',
    REUNION_OBJET: 'Comité de pilotage n° 3 du projet Atlas',
    REUNION_DATE: '2026-11-20',
    PARTICIPANTS: ['Léa Martin (DSI)', 'Marc Petit (DAF)', 'Sonia Roux (cheffe de projet)'],
    MATIERE: 'budget ok 120k validé par Marc. retard lot 2 (fournisseur) ~2 sem, Sonia relance. go recette 15/12 ? à confirmer. Léa : former les key users avant janvier',
    PUBLIC: 'Direction générale'
  },
  'rd-04': {
    TYPE_PUBLI: 'post',
    SUJET: 'Ce que 3 ans de télétravail ont changé dans nos réunions',
    ANGLE: 'experience',
    OBJECTIF_PUB: 'reactions',
    MESSAGE_CLE: 'Une réunion sans ordre du jour ne devrait pas avoir lieu.',
    MATIERE_PUB: 'Nous avons réduit nos réunions de 30 % en 2025 en imposant un ordre du jour envoyé la veille.',
    PUBLIC: 'Managers'
  },
  'rd-05': {
    TYPE_COMM: 'presse',
    NATURE: 'positive',
    ORGANISATION: 'Atelier Lumen, studio de design, 45 salariés',
    ANNONCE: 'Ouverture d\'un second site à Lyon le 1er avril 2027, 15 recrutements prévus.',
    PORTE_PAROLE: 'Claire Dubois, directrice générale',
    IDEE_CITATION: 'Fierté de s\'ancrer dans la région, envie de travailler avec les entreprises locales.',
    CONTACT_PRESSE: 'Paul Leroy, presse@lumen.fr'
  },
  'cr-01': {
    OBJET_NOM: 'application',
    DESCRIPTION_NOM: 'Application de covoiturage entre voisins, pour les zones rurales.',
    IMPRESSIONS: ['entraide', 'simplicité'],
    STYLES_NOM: ['evocateur', 'invente'],
    LONGUEUR_NOM: 'court',
    MARCHE: 'international',
    A_EVITER_NOM: ['car', 'go'],
    NB_NOMS: 20
  },
  'cr-02': {
    QUESTION_IDEES: 'Comment pourrions-nous faire revenir nos clients en magasin le samedi ?',
    CONTRAINTES_IDEES: 'Budget de 5 000 €, à lancer avant l\'été.',
    DEJA_ESSAYE: 'Promotions de -20 %, carte de fidélité.',
    METHODES: ['inversion', 'analogies'],
    CRITERES_IDEES: ['impact', 'faisabilite', 'cout']
  },
  'cr-03': {
    USAGE_SLOGAN: 'signature',
    MARQUE_SLOGAN: 'Planif\'RH',
    DESCRIPTION_SLOGAN: 'Plannings d\'équipe faits en 10 minutes au lieu d\'une journée.',
    CIBLE_SLOGAN: 'Responsables RH',
    BENEFICE: 'Retrouver du temps pour son équipe',
    REGISTRES: ['emotion', 'benefice']
  },
  'cr-04': {
    USAGE_IMAGE: 'reseaux',
    SUJET_IMAGE: 'Une équipe qui prépare des colis dans un entrepôt lumineux, ambiance détendue.',
    STYLE_IMAGE: 'photo',
    AMBIANCE: ['lumière du matin', 'tons chauds'],
    CADRAGE: 'plan-moyen',
    FORMAT_IMAGE: '4:5',
    A_EVITER_IMAGE: ['logos', 'texte'],
    OUTIL_IMAGE: 'midjourney'
  },
  'cr-05': {
    NOM_MARQUE: 'Atelier Lumen',
    ACTIVITE: 'Studio de design d\'intérieur pour les restaurants.',
    PERSONNALITE: ['chaleureuse', 'experte'],
    STYLE_LOGO: 'artisanal',
    COULEURS_EVITEES: ['rouge vif'],
    OUTIL_IMAGE: 'ideogram'
  },
  'dv-01': {
    CODE_REVUE: 'export async function getUser (id) {\n  const res = await fetch(`/api/users/${id}`)\n  return res.json()\n}',
    STACK: 'JavaScript',
    BUT_CODE: 'Récupère un utilisateur par son identifiant',
    PRIORITES: ['bugs', 'securite'],
    EXIGENCE: 'strict'
  },
  'dv-02': {
    ERREUR: 'TypeError: Cannot read properties of undefined (reading \'map\')\n    at setup (TaskList.vue:12)',
    CODE_BUG: 'const tasks = ref()\nconst titles = tasks.value.map(t => t.title)',
    STACK: 'Vue / Nuxt',
    ENVIRONNEMENT: 'Nuxt 4, Node 22, Chrome 131',
    ATTENDU: 'La liste des tâches s\'affiche',
    FREQUENCE: 'parfois'
  },
  'dv-03': {
    FONCTIONNALITE: 'Un bouton « Copier » qui copie le prompt et affiche « Copié » pendant 2 secondes.',
    STACK: 'Vue / Nuxt',
    CONTRAINTES_DEV: ['sans-dependance', 'accessibilite'],
    FRAMEWORK_TESTS: 'Vitest'
  },
  'dv-04': {
    BESOIN_PRODUIT: 'Les clients veulent suivre leur commande sans appeler le service client.',
    UTILISATEURS: ['client connecté', 'service client'],
    ESTIMATION: true,
    FORMAT: 'CSV'
  },
  'dv-06': {
    PRODUIT: 'Application de prise de rendez-vous pour kinésithérapeutes',
    UTILISATEURS_UI: 'Patients de 25 à 70 ans, peu à l\'aise avec le numérique',
    ECRAN: 'La page de choix du créneau',
    LIVRABLE_UI: 'framework',
    FRAMEWORK_UI: 'Vue + Tailwind'
  },
  'dv-05': {
    TYPE_DOC: 'readme',
    NOM_PROJET: 'Promptfolio',
    DESCRIPTION_PROJET: 'Générateur de prompts professionnels, 100 % dans le navigateur.',
    STACK: 'Vue / Nuxt',
    STRUCTURE: 'app/\n  components/\n  data/prompts/\nscripts/',
    COMMANDES: 'npm install\nnpm run dev\nnpm run generate'
  },
  'ev-01': {
    TYPE_EVENT: 'seminaire',
    DATE_EVENT: '2027-03-18',
    PARTICIPANTS_NB: 120,
    LIEU: 'Lyon, Cité internationale',
    OBJECTIF_EVENT: 'Fédérer les équipes après la fusion',
    BUDGET_EVENT: '25 000 € HT',
    EQUIPE_ORGA: ['Julie (logistique)', 'Marc (communication)'],
    POINTS_ATTENTION: ['pmr', 'alimentation']
  },
  'ev-02': {
    TYPE_EVENT: 'seminaire',
    DATE_EVENT: '2027-03-18',
    PARTICIPANTS_NB: 120,
    LIEU: 'Lyon, Cité internationale',
    OBJECTIF_EVENT: 'Fédérer les équipes après la fusion',
    BUDGET_EVENT: '25 000 € HT',
    AMBIANCES: ['conviviale', 'inspirante']
  },
  'ev-03': {
    TYPE_EVENT: 'seminaire',
    DATE_EVENT: '2027-03-18',
    PARTICIPANTS_NB: 120,
    LIEU: 'Lyon, Cité internationale',
    OBJECTIF_EVENT: 'Fédérer les équipes après la fusion',
    HORAIRES: '8 h 30 – 17 h 30',
    PROGRAMME: [
      { heure: '08:30', sequence: 'Accueil café', intervenant: '', technique: '' },
      { heure: '09:15', sequence: 'Ouverture', intervenant: 'Claire Dubois (DG)', technique: 'Micro, vidéoprojecteur' },
      { heure: '09:30', sequence: 'Ateliers', intervenant: '', technique: '' }
    ],
    EQUIPE_SUR_PLACE: ['Karim (technique)', 'Julie (accueil)'],
    FORMAT: 'CSV'
  },
  'ev-04': {
    TYPE_EVENT: 'seminaire',
    DATE_EVENT: '2027-03-18',
    PARTICIPANTS_NB: 120,
    LIEU: 'Lyon, Cité internationale',
    OBJECTIF_EVENT: 'Fédérer les équipes après la fusion',
    PUBLIC_EVENT: ['clients', 'partenaires'],
    MESSAGES: ['save-the-date', 'invitation', 'rappel'],
    CANAL_EVENT: 'email',
    LIEN_INSCRIPTION: 'https://exemple.fr/inscription'
  },
  'ev-05': {
    TYPE_EVENT: 'seminaire',
    DATE_EVENT: '2027-03-18',
    PARTICIPANTS_NB: 120,
    LIEU: 'Lyon, Cité internationale',
    OBJECTIF_EVENT: 'Fédérer les équipes après la fusion',
    BILAN_MODE: 'analyse',
    INDICATEURS_EVENT: [{ indicateur: 'Présents', prevu: '120', reel: '104' }, { indicateur: 'Budget (€)', prevu: '25000', reel: '27300' }],
    VERBATIMS: 'Très bons ateliers. Trop de monde au déjeuner. Super ambiance.'
  },
  'pe-01': { OCCASION: 'anniversaire-enfant', POUR_QUI: 'Léa, 7 ans', ADULTES: 4, ENFANTS: 10, AGES_ENFANTS: '6 à 8 ans', GOUTS: ['dinosaures', 'dessin'], ALLERGIES: ['arachide'], BUDGET_PERSO: '150 €' },
  'pe-02': { OCCASION_REPAS: 'noel', FORMULE: 'partage', ADULTES: 10, ENFANTS: 3, AGES_ENFANTS: '2, 6 et 11 ans', INVITES: ['Mamie Jo', 'Oncle Paul', 'Inès'], ALLERGIES: ['sans-gluten'] },
  'pe-03': { DEPART: 'frigo', INGREDIENTS: ['3 courgettes', '4 œufs', 'un reste de riz', 'feta'], ADULTES: 2, ENFANTS: 2, ALLERGIES: ['fruits-coque'], TEMPS: '45', NIVEAU: 'debutant' },
  'pe-04': { DATES: 'du 12 au 19 juillet', VILLE: 'Lyon', ADULTES: 2, ENFANTS: 2, AGES_ENFANTS: '3 et 7 ans', TRANSPORT: 'voiture', INTERETS: ['nature', 'plage', 'enfants'], BUDGET_PERSO: '1 800 €' },
  'pe-05': { DESTINATAIRE_CADEAU: 'Mon père, 62 ans', OCCASION_CADEAU: 'Départ à la retraite', AIME: ['jardinage', 'histoire'], A_DEJA: ['sécateur électrique'], BUDGET_PERSO: '50 à 80 €' },
  'ca-01': { POSTE_VISE: 'Cheffe de projet digital', CV_ACTUEL: 'Chargée de projet web chez Lumen (2021-2025) : refonte du site, +25 % de conversion.', OFFRE_EMPLOI: 'Cheffe de projet digital, 5 ans d\'expérience, agilité, pilotage de prestataires.' },
  'ca-02': { POSTE_VISE: 'Cheffe de projet digital', ENTREPRISE_CA: 'Atelier Lumen, studio de design de 40 personnes', REALISATIONS: [{ texte: 'Refonte du site e-commerce, +25 % de conversion' }], OFFRE_EMPLOI: 'Cheffe de projet digital' },
  'ca-03': { POSTE_VISE: 'Cheffe de projet digital', PARCOURS: '5 ans en agence web, pilotage de 3 refontes', INQUIETUDES: 'Un trou de 8 mois dans mon CV' },
  'ca-04': { POSTE_VISE: 'Cheffe de projet digital', SALAIRE_PROPOSE: 45000, OBJECTIF_SAL: 52000, MINIMUM_SAL: 48000, ARGUMENTS_SAL: [{ texte: 'Offre concurrente à 50 000 €' }], AVANTAGES: ['teletravail'] },
  'ca-05': { POSTE_VISE: 'Consultante UX freelance', PROFIL_ACTUEL: 'Titre : UX designer. Infos : 6 ans d\'expérience…', MOTS_CLES_LI: ['UX design', 'Figma'] },
  'dt-01': { BESOIN_FORMULE: 'Total des ventes de mars pour la région Nord', STRUCTURE: [{ colonne: 'A', nom: 'Date', type: 'date', exemple: '15/03/2026' }, { colonne: 'B', nom: 'Région', type: 'texte', exemple: 'Nord' }, { colonne: 'C', nom: 'Montant', type: 'montant', exemple: '1250' }] },
  'dt-02': { AUTOMATISATION: 'Copier les lignes « payé » de Ventes vers Archives puis les effacer' },
  'dt-03': { QUESTIONS_DONNEES: 'Quelle région progresse ?', EXTRAIT: 'Date;Région;Montant\n15/03/2026;Nord;1250\n16/03/2026;Sud;980' },
  'dt-04': { OBJECTIF_CLASSEUR: 'Suivre les ventes mensuelles, lu par la direction', INDICATEURS: ['Chiffre d\'affaires', 'Marge'] },
  'dt-05': { MOTEUR_SQL: 'PostgreSQL', SCHEMA_SQL: 'CREATE TABLE commandes (id SERIAL, client_id INT, montant NUMERIC, cree_le DATE);', BESOIN_SQL: 'Chiffre d\'affaires par client sur 12 mois', VOLUME_SQL: 'gros' },
  'dt-06': { PROBLEMES_DONNEES: ['doublons', 'dates'] },
  'ap-01': { SUJET_APP: 'La variance', BLOCAGE: 'Pourquoi diviser par n−1 ?', APPROCHES: ['analogie', 'metier'], METIER: 'boulangère' },
  'ap-02': { OBJECTIF_REVISION: 'Partiel de statistiques', DATE_EXAMEN: '2027-01-20', TEMPS_DISPO: '1 h par jour', PROGRAMME: 'Chapitres 1 à 6' },
  'ap-03': { COURS: 'La photosynthèse transforme la lumière en énergie chimique.' },
  'ap-04': { SUJET_APP: 'Les fractions', CONTEXTE_APP: 'scolaire', CLASSE: '5e' },
  'ap-05': { SUJET_FORMATION: 'Mener un entretien de découverte', PUBLIC_FORMATION: '12 commerciaux débutants', DUREE_FORMATION: '1 journée', OBJECTIFS_PEDA: [{ texte: 'Poser des questions ouvertes' }] },
  'mr-01': { POSTE_MR: 'Développeur·se back-end', MISSIONS: 'Concevoir les API, maintenir la base', COMPETENCES_REQUISES: ['Node.js', 'SQL'], CONDITIONS: 'CDI, Lyon, 2 jours de télétravail' },
  'mr-02': { POSTE_MR: 'Technicien support', OBJECTIFS_ANNEE: [{ objectif: 'Réduire le délai de réponse à 4 h', resultat: '5 h', commentaire: '' }], SUJETS_SENSIBLES: 'Demande d\'augmentation' },
  'mr-03': { SITUATION_MR: 'Rapports rendus en retard 3 fois ce mois-ci', OBJECTIF_RETOUR: 'Rapports rendus le vendredi', ANTECEDENTS: 'Oui, à l\'oral il y a un mois' },
  'mr-04': { POSTE_MR: 'Chargée de clientèle', DATE_ARRIVEE: '2027-01-04', MODE_TRAVAIL: 'distance' },
  'mr-05': { SUJET_REUNION: 'Choisir le prestataire du nouveau site', DUREE_REUNION: '45 min' },
  'mr-06': { POSTE_MR: 'Chargé·e de clientèle', COMPETENCES_CLES: ['Écoute', 'Organisation'], CANDIDATS: [{ nom: 'Candidat A', notes: 'Bon exemple de gestion de conflit' }, { nom: 'Candidat B', notes: 'Peu d\'exemples concrets' }] },
  'vt-06': { CLIENT_CONTEXTE: 'PME de 40 personnes, veut digitaliser ses devis', SOLUTION: 'Logiciel de devis en ligne et formation', LIGNES_PRIX: [{ prestation: 'Licence annuelle', quantite: '10', prix: '1 200 €', option: false }, { prestation: 'Formation', quantite: '1', prix: '800 €', option: true }] },
  'gp-05': { NOM_PROJET: 'Refonte du site', OBJECTIF: 'Nouveau site e-commerce en juin', RISQUES_CONNUS: [{ risque: 'Retard du prestataire', cause: 'Équipe réduite', consequence: 'Lancement décalé' }] },
  'cr-06': { SUJET_VIDEO: '3 erreurs à éviter avec un vélo électrique', DUREE_VIDEO: '45 secondes', MOYENS_VIDEO: ['voix-off', 'illustrations'], CTA_VIDEO: 'Réserver un essai' },
  'pe-07': { DESTINATAIRE_COURRIER: 'Service client de l\'opérateur', SITUATION_COURRIER: 'Facturé 89 € deux fois en octobre', DEMANDE_COURRIER: 'Remboursement de 89 € sous 15 jours', PIECES_JOINTES: ['Facture d\'octobre'] },
  'pe-06': { DATE_DEMENAGEMENT: '2027-07-01', DEPART: 'T3 de 65 m², 4e étage sans ascenseur, Lille', ARRIVEE: 'Maison de 100 m², Nantes', ADULTES: 2, ENFANTS: 1, AGES_ENFANTS: '8 ans', ANIMAUX: ['un chat'], FORMULE_DEMENAGEMENT: 'camion', STATUT: 'locataire' }
}

for (const domain of DOMAINS.filter(d => !d.comingSoon)) {
  for (const template of domain.templates) {
    console.log(`\n== ${template.id} — ${template.title.fr}`)
    const steps = getFormSteps(template)
    check(steps.length === 4 && steps.every(s => s.fields.length), 'étapes du formulaire générées')

    const empty = validatePrompt(template, getInitialValues(template, 'fr'), 'fr')
    check(empty.length > 0, `formulaire vide refusé (${empty.map(e => e.key).join(', ')})`)

    for (const locale of ['fr', 'en']) {
      const values = { ...getInitialValues(template, locale), ...CASES[template.id] }
      const errors = validatePrompt(template, values, locale)
      check(errors.length === 0, `cas d'exemple valide [${locale}]${errors.length ? ' → ' + JSON.stringify(errors) : ''}`)
      const prompt = buildPrompt(template, values, { locale })
      check(!/\{\{\w+\}\}/.test(prompt), `aucune variable non résolue [${locale}]`)
      // Le code collé par l'utilisateur (entre ```) peut contenir « undefined » ou « null » légitimement.
      const outsideCode = prompt.replace(/(`{3,})[\s\S]*?\1/g, '')
      check(!/\bundefined\b|\bnull\b|\[object/.test(outsideCode), `aucune valeur parasite [${locale}]`)
      const s = promptStats(prompt)
      console.log(`    ${locale}: ${s.words} mots, ~${s.tokens} tokens`)
      writeFileSync(new URL(`${template.id}.${locale}.txt`, out), prompt)
    }
  }
}

// Validation des réseaux de tâches
console.log('\n== validation GP-02')
const gp02 = tpl('gp-02')
const base = getInitialValues(gp02, 'fr')
const cyc = validatePrompt(gp02, { ...base, TACHES: [
  { id: 'A', intitule: 'a', duree: 1, predecesseurs: ['B'] },
  { id: 'B', intitule: 'b', duree: 1, predecesseurs: ['A'] }
] }, 'fr')
check(cyc.some(e => /circulaire/.test(e.message)), 'boucle détectée')
const unknown = validatePrompt(gp02, { ...base, TACHES: [
  { id: 'A', intitule: 'a', duree: 1, predecesseurs: ['Z'] },
  { id: 'B', intitule: 'b', duree: 1, predecesseurs: [] }
] }, 'fr')
check(unknown.some(e => /inexistante/.test(e.message)), 'prédécesseur inexistant détecté')
const tachesField = getFormSteps(gp02).find(s => s.id === 'contexte').fields.find(f => f.key === 'TACHES')
check(createItem(tachesField, [{ id: 'A' }, { id: 'B' }]).id === 'C', 'ID automatique suivant = C')

// Comparateur : offres pré-remplies, total des poids imposé
console.log('\n== validation VT-02')
const vt02 = DOMAINS.find(d => d.id === 'vente').templates.find(t => t.id === 'vt-02')
const vtBase = getInitialValues(vt02, 'fr')
check(vtBase.OFFRES.length === 2 && vtBase.OFFRES.every(o => o.nom === ''), '2 offres vides au départ')
const badSum = validatePrompt(vt02, { ...vtBase, ...CASES['vt-02'], CRITERES: [{ critere: 'Prix', poids: 60 }, { critere: 'Support', poids: 30 }] }, 'fr')
check(badSum.some(e => /doit faire 100 \(actuellement 90\)/.test(e.message)), 'total des poids ≠ 100 détecté')
const noGrid = validatePrompt(vt02, { ...vtBase, ...CASES['vt-02'], CRITERES: [] }, 'fr')
check(noGrid.length === 0, 'grille vide acceptée (l\'IA la propose)')
const oneOffer = validatePrompt(vt02, { ...vtBase, ...CASES['vt-02'], OFFRES: [CASES['vt-02'].OFFRES[0]] }, 'fr')
check(oneOffer.some(e => e.key === 'OFFRES'), 'une seule offre refusée')
check(/GRILLE PROPOSÉE/.test(buildPrompt(vt02, { ...vtBase, ...CASES['vt-02'], CRITERES: [] }, { locale: 'fr' })), 'grille proposée quand elle est vide')

// Argumentaire : professionnels / particuliers
const autre = buildPrompt(vt02, { ...vtBase, ...CASES['vt-02'], HORIZON: 'autre', HORIZON_AUTRE: '20 ans' }, { locale: 'fr' })
check(autre.includes('Le coût total se calcule sur 20 ans.') && autre.includes('coût total sur 20 ans'), 'horizon « Autre » : durée libre reprise dans le prompt')
check(validatePrompt(vt02, { ...vtBase, ...CASES['vt-02'], HORIZON: 'autre' }, 'fr').some(e => e.key === 'HORIZON_AUTRE'), 'horizon « Autre » : durée obligatoire')

const critField = vt02.fields.find(f => f.key === 'CRITERES')
for (const [cat, rows] of Object.entries(critField.presets)) {
  check(rows.reduce((a, r) => a + r[2], 0) === 100, `grille type « ${cat} » = 100`)
}
check(critField.preset({ CATEGORIE: 'credit' }, 'en')[0].critere === 'Total cost of credit', 'grille type traduite')
const credit = buildPrompt(vt02, { ...vtBase, ...CASES['vt-02'], CATEGORIE: 'credit' }, { locale: 'fr' })
check(credit.includes('Type d\'achat : crédit ou financement') && credit.includes('Taux et mensualité : 12 €') && credit.includes('- Crédit : compare le coût total'), 'type crédit : libellés des offres et règle adaptés')
check(!buildPrompt(vt02, { ...vtBase, ...CASES['vt-02'] }, { locale: 'fr' }).includes('Type d\'achat'), 'type général : aucune ligne ajoutée')

console.log('\n== VT-01 particuliers')
const vt01 = DOMAINS.find(d => d.id === 'vente').templates.find(t => t.id === 'vt-01')
const b2c = { ...getInitialValues(vt01, 'fr'), ...CASES['vt-01'], TYPE_CLIENT: 'b2c', PROFIL_CLIENT: 'Jeune couple' }
check(validatePrompt(vt01, b2c, 'fr').length === 0, 'particulier valide sans fonction (champ masqué)')
const pB2c = buildPrompt(vt01, b2c, { locale: 'fr' })
check(pB2c.includes('Profil du client : Jeune couple') && pB2c.includes('Client particulier'), 'profil et règle « particulier » dans le prompt')
check(!pB2c.includes('Interlocuteur : DRH') && !pB2c.includes('Taille :'), 'fonction et taille masquées absentes du prompt')
check(validatePrompt(vt01, { ...b2c, PROFIL_CLIENT: '' }, 'fr').some(e => e.key === 'PROFIL_CLIENT'), 'profil obligatoire pour un particulier')

// Négociation, annonce, prospection : choix qui adaptent le formulaire et le prompt
console.log('\n== VT-03 / VT-04 / VT-05')
const vente = id => DOMAINS.find(d => d.id === 'vente').templates.find(t => t.id === id)
const vt03 = vente('vt-03')
const buyer = buildPrompt(vt03, { ...getInitialValues(vt03, 'fr'), ...CASES['vt-03'] }, { locale: 'fr' })
check(buyer.includes('Je suis acheteur') && buyer.includes('ne révèle jamais ton budget maximum') && !buyer.includes('- Vendeur :'), 'négociation : règle acheteur seulement')
check(buyer.includes('- Prix : je vise 40 000 € ; je peux céder jusqu\'à 44 000 €'), 'négociation : points négociables reformulés')
const seuilField = vt03.fields.find(f => f.key === 'SEUIL')
check(fieldText(seuilField.label, { POSITION: 'vendeur' }).fr.startsWith('Prix plancher') && fieldText(seuilField.label, { POSITION: 'acheteur' }).fr.startsWith('Budget maximum'), 'négociation : libellé du seuil selon le rôle')
check(vt03.fields.find(f => f.key === 'POINTS').preset({}, 'fr').length === 4, 'négociation : sujets courants pré-remplis')
const interV = buildPrompt(vt03, { ...getInitialValues(vt03, 'fr'), ...CASES['vt-03'], POSITION: 'intermediaire', REPRESENTE: 'vendeur', METIER_INTER: 'agent immobilier' }, { locale: 'fr' })
check(interV.includes('Je suis agent immobilier, intermédiaire') && interV.includes('Je représente le vendeur, mon mandant') && interV.includes('défends la valeur') && !interV.includes('ne révèle jamais ton budget maximum'), 'négociation intermédiaire : métier, mandant vendeur, règle vendeur')
check(interV.includes('ne révèle jamais le seuil de mon mandant') && interV.includes('commission') && interV.includes('Aucune information confidentielle'), 'négociation intermédiaire : règles propres au rôle')
const interDeux = buildPrompt(vt03, { ...getInitialValues(vt03, 'fr'), ...CASES['vt-03'], POSITION: 'intermediaire', REPRESENTE: 'deux', METIER_INTER: '' }, { locale: 'fr' })
check(interDeux.includes('Je suis intermédiaire dans cette affaire') && interDeux.includes('ne représente aucune partie') && interDeux.includes('reste neutre') && !interDeux.includes('- Vendeur :') && !interDeux.includes('- Acheteur :') && interDeux.includes('Parties :'), 'négociation intermédiaire entre les deux parties : neutralité, pas de règle de camp')
check(fieldText(seuilField.label, { POSITION: 'intermediaire', REPRESENTE: 'acheteur' }).fr.startsWith('Budget maximum de l\'acheteur') && fieldText(vt03.fields.find(f => f.key === 'AUTRE_PARTIE').label, { POSITION: 'intermediaire', REPRESENTE: 'acheteur' }).fr === 'Le vendeur', 'négociation intermédiaire : libellés selon la partie représentée')
check(!isFieldVisible(vt03.fields.find(f => f.key === 'REPRESENTE'), { POSITION: 'vendeur' }) && isFieldVisible(vt03.fields.find(f => f.key === 'REPRESENTE'), { POSITION: 'intermediaire' }), 'négociation : « Vous représentez » seulement pour un intermédiaire')
const interEn = buildPrompt(vt03, { ...getInitialValues(vt03, 'en'), ...CASES['vt-03'], POSITION: 'intermediaire', REPRESENTE: 'acheteur', METIER_INTER: 'courtier' }, { locale: 'en' })
check(interEn.includes('(profession: broker)') && interEn.includes('I represent the buyer') && interEn.includes('never reveal your maximum budget'), 'négociation intermédiaire : prompt anglais')
const vt04 = vente('vt-04')
const immo = buildPrompt(vt04, { ...getInitialValues(vt04, 'fr'), ...CASES['vt-04'] }, { locale: 'fr' })
check(immo.includes('Classe énergie (DPE) : C') && immo.includes('mentions obligatoires'), 'annonce immobilière : DPE et mentions obligatoires')
const produit = buildPrompt(vt04, { ...getInitialValues(vt04, 'fr'), ...CASES['vt-04'], TYPE_ANNONCE: 'produit' }, { locale: 'fr' })
check(!produit.includes('DPE') && !produit.includes('Surface') && produit.includes('5 points clés'), 'fiche produit : champs immobiliers masqués, points clés ajoutés')
const vt05 = vente('vt-05')
const prosB2c = buildPrompt(vt05, { ...getInitialValues(vt05, 'fr'), ...CASES['vt-05'], TYPE_CLIENT: 'b2c', PROFIL_CLIENT: 'Famille' }, { locale: 'fr' })
check(prosB2c.includes('consentement préalable') && !prosB2c.includes('fonction de l\'interlocuteur'), 'prospection particuliers : règle de consentement')
const prosLinkedin = buildPrompt(vt05, { ...getInitialValues(vt05, 'fr'), ...CASES['vt-05'], CANAL_SEQ: 'linkedin' }, { locale: 'fr' })
check(prosLinkedin.includes('300 caractères') && !prosLinkedin.includes('ne plus être contacté') && !prosLinkedin.includes('message vocal'), 'prospection LinkedIn : règles propres au canal')

// Rédaction : choix multiple, format unique, règle par situation
console.log('\n== RD-01 / RD-02')
const redac = id => DOMAINS.find(d => d.id === 'redaction').templates.find(t => t.id === id)
const rd01 = redac('rd-01')
const rw = buildPrompt(rd01, { ...getInitialValues(rd01, 'fr'), ...CASES['rd-01'] }, { locale: 'fr' })
check(rw.includes('Objectifs : corriger, raccourcir, changer de ton.'), 'réécriture : objectifs cochés listés dans l\'ordre')
check(rw.includes('Adopte un ton chaleureux') && !rw.includes('Conserve le ton d\'origine') && !rw.includes('Adapte le texte à ce public'), 'réécriture : étapes selon les objectifs')
check(!getFormSteps(rd01).find(s => s.id === 'reponse').fields.some(f => f.key === 'FORMAT') && rw.includes('### FORMAT DE SORTIE : Texte rédigé'), 'format unique : pas de choix, section format conservée')
check(validatePrompt(rd01, { ...getInitialValues(rd01, 'fr'), ...CASES['rd-01'], OBJECTIFS_REECRITURE: [] }, 'fr').some(e => e.key === 'OBJECTIFS_REECRITURE'), 'réécriture : au moins un objectif')
check(validatePrompt(rd01, { ...getInitialValues(rd01, 'fr'), ...CASES['rd-01'], OBJECTIFS_REECRITURE: ['public'] }, 'fr').some(e => e.key === 'PUBLIC_CIBLE'), 'réécriture : public obligatoire si « Adapter à un public »')
const rd02 = redac('rd-02')
const mail = buildPrompt(rd02, { ...getInitialValues(rd02, 'fr'), ...CASES['rd-02'] }, { locale: 'fr' })
check(mail.includes('pour annoncer une mauvaise nouvelle') && mail.includes('Annonce la nouvelle dès le premier paragraphe') && !mail.includes('Dis non clairement'), 'email : une seule règle, celle de la situation')
check(mail.includes('À préserver : la relation, ma crédibilité'), 'email : enjeux cochés dans les données')

console.log('\n== RD-03 / RD-04 / RD-05')
const rd03 = redac('rd-03')
const crP = buildPrompt(rd03, { ...getInitialValues(rd03, 'fr'), ...CASES['rd-03'] }, { locale: 'fr' })
check(crP.includes('<reunion>') && crP.includes('| Action | Responsable | Échéance |') && !crP.includes('propos central'), 'compte rendu : réunion, plan d\'actions, pas d\'étapes de synthèse')
const synP = buildPrompt(rd03, { ...getInitialValues(rd03, 'fr'), ...CASES['rd-03'], TYPE_SYNTHESE: 'synthese', QUESTION: 'Faut-il renouveler ?' }, { locale: 'fr' })
check(!synP.includes('<reunion>') && synP.includes('en répondant à la question : Faut-il renouveler ?') && !synP.includes('Responsable'), 'note de synthèse : champs de réunion masqués, question reprise')
const rd04 = redac('rd-04')
const postP = buildPrompt(rd04, { ...getInitialValues(rd04, 'fr'), ...CASES['rd-04'] }, { locale: 'fr' })
check(postP.includes('1 300 caractères') && !postP.includes('méta-description'), 'post : longueur LinkedIn, pas de méta-description')
const artP = buildPrompt(rd04, { ...getInitialValues(rd04, 'fr'), ...CASES['rd-04'], TYPE_PUBLI: 'article', MOTS_CLES: ['télétravail'] }, { locale: 'fr' })
check(artP.includes('méta-description') && artP.includes('mots-clés indiqués') && !artP.includes('hashtags'), 'article : titres, méta-description, mots-clés')
const rd05 = redac('rd-05')
const pr = buildPrompt(rd05, { ...getInitialValues(rd05, 'fr'), ...CASES['rd-05'] }, { locale: 'fr' })
check(pr.includes('pyramide inversée') && pr.includes('[CITATION À VALIDER]') && pr.includes('400 mots'), 'communiqué de presse : construction et citation à valider')
const prEn = buildPrompt(rd05, { ...getInitialValues(rd05, 'en'), ...CASES['rd-05'] }, { locale: 'en' })
check(prEn.includes('I need to write a press release announcing'), 'communiqué : article anglais correct')
const inter = buildPrompt(rd05, { ...getInitialValues(rd05, 'fr'), ...CASES['rd-05'], TYPE_COMM: 'interne', NATURE: 'sensible', PORTE_PAROLE: '' }, { locale: 'fr' })
check(inter.includes('[CITATION À OBTENIR]') && inter.includes('Sujet sensible') && !inter.includes('Contact presse'), 'communiqué interne sensible : citation à obtenir, contact presse masqué')

console.log('\n== Créatif')
const crea = id => DOMAINS.find(d => d.id === 'creatif').templates.find(t => t.id === id)
const built = (id, extra = {}) => buildPrompt(crea(id), { ...getInitialValues(crea(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const noms = built('cr-01')
check(noms.includes('répartis entre les styles demandés') && noms.includes('prononce facilement en anglais') && noms.includes('[À VÉRIFIER]'), 'noms : styles, international, disponibilité à vérifier')
check(built('cr-02', { METHODES: [] }).includes('en choisissant 3 méthodes') && built('cr-02').includes('inversion (chercher comment aggraver'), 'idées : méthodes choisies ou laissées à l\'IA')
check(built('cr-03', { USAGE_SLOGAN: 'email' }).includes('50 caractères') && !built('cr-03', { USAGE_SLOGAN: 'email' }).includes('6 mots au maximum'), 'slogans : objet d\'email sans limite en mots')
const mj = built('cr-04')
check(mj.includes('--ar') && !mj.includes('prompt négatif séparé') && !mj.includes('génère ensuite l\'image'), 'image Midjourney : syntaxe propre, pas de génération directe')
check(built('cr-04', { OUTIL_IMAGE: 'chatgpt' }).includes('génère ensuite l\'image'), 'image ChatGPT : génération directe proposée')
check(validatePrompt(crea('cr-04'), { ...getInitialValues(crea('cr-04'), 'fr'), ...CASES['cr-04'] }, 'fr').length === 0, 'image : formulaire valide')
const logo = built('cr-05')
check(logo.includes('nom de la marque écrit exactement entre guillemets') && logo.includes('codes hexadécimaux') && logo.includes('N\'imite ni une marque'), 'logo Ideogram : texte autorisé, palette, règle de propriété')

console.log('\n== Développement')
const dev = id => DOMAINS.find(d => d.id === 'developpement').templates.find(t => t.id === id)
const devP = (id, extra = {}) => buildPrompt(dev(id), { ...getInitialValues(dev(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const rev = devP('dv-01')
check(rev.includes('```\nexport async function getUser (id) {\n  const res') && rev.includes('Exigence maximale'), 'revue : code entre ```, indentation conservée, exigence stricte')
check(devP('dv-01', { CODE_REVUE: 'const md = `\n```js\nx\n```\n`' }).includes('````\nconst md'), 'revue : code contenant ``` entouré de ````')
const dbg = devP('dv-02')
check(dbg.includes('n\'est pas systématique') && !dbg.includes('Écarte les pistes déjà tentées'), 'debug intermittent : piste temps / cache, pas d\'étape « déjà tenté »')
const feat = devP('dv-03')
check(feat.includes('Écris les tests avec Vitest') && feat.includes('Aucune nouvelle dépendance') && feat.includes('HTML sémantique') && !feat.includes('valide les entrées'), 'fonctionnalité : tests, contraintes cochées seulement')
check(getInitialValues(dev('dv-03'), 'fr').PREVIEW === true, 'fonctionnalité : aperçu activé par défaut')
const us = devP('dv-04')
check(us.includes('ID;Titre;Description;Criteres;Points') && us.includes('(1, 2, 3, 5, 8, 13)') && us.includes('Gherkin'), 'user stories : CSV, points, Gherkin')
const doc = devP('dv-05')
check(doc.includes('````markdown') && doc.includes('licence') && !doc.includes('Options envisagées'), 'doc README : sections, bloc ````markdown, pas de champ ADR')
check(devP('dv-05', { TYPE_DOC: 'adr', OPTIONS_ADR: 'SPA, SSG' }).includes('Options envisagées : SPA, SSG') && !devP('dv-05', { TYPE_DOC: 'adr' }).includes('Lecteurs :'), 'doc ADR : options, pas de lecteur')

const ui = devP('dv-06')
check(ui.includes('Écris le code complet avec Vue + Tailwind') && ui.includes('vise le niveau AA') && ui.includes('Conçois d\'abord pour mobile') && !ui.includes('<interface>'), 'interface (créer) : framework, AA, mobile d\'abord, pas de bloc audit')
const audit = devP('dv-06', { DEMARCHE_UI: 'auditer', INTERFACE: 'Page de paiement', GRILLE: ['wcag'] })
check(audit.includes('Bloquant') && audit.includes('1.4.3 Contraste') && audit.includes('référence pour l\'audit : WCAG AA') && !audit.includes('vise le niveau') && !audit.includes('Vue + Tailwind') && !audit.includes('N\'invente aucune fonction'), 'interface (auditer) : gravité, WCAG, niveau de référence, pas de code')
check(devP('dv-06', { DEMARCHE_UI: 'auditer', INTERFACE: 'x' }).includes('principes d\'ergonomie de Nielsen et les bases'), 'interface (auditer) sans grille : Nielsen par défaut')
const jr = devP('dv-06', { DEMARCHE_UI: 'parcours', OBJECTIF_USER: 'Premier rendez-vous' })
check(jr.includes('cas limites') && jr.includes('N° | Écran') && !jr.includes('<ecran>'), 'interface (parcours) : cas limites, tableau des étapes')
check(validatePrompt(dev('dv-06'), { ...getInitialValues(dev('dv-06'), 'fr'), ...CASES['dv-06'], DEMARCHE_UI: 'parcours' }, 'fr').some(e => e.key === 'OBJECTIF_USER') && !validatePrompt(dev('dv-06'), { ...getInitialValues(dev('dv-06'), 'fr'), ...CASES['dv-06'] }, 'fr').length, 'interface : champs obligatoires selon la démarche')

console.log('\n== Événementiel')
const evt = id => DOMAINS.find(d => d.id === 'evenementiel').templates.find(t => t.id === id)
const evP = (id, extra = {}) => buildPrompt(evt(id), { ...getInitialValues(evt(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const orga = evP('ev-01')
check(orga.includes('Type d\'événement : séminaire') && orga.includes('date réelle de chaque jalon') && orga.includes('coût par participant') && orga.includes('mobilité réduite') && !orga.includes('bas carbone'), 'organisation : données, dates, budget fourni, points d\'attention cochés')
check(evP('ev-01', { BUDGET_EVENT: '' }).includes('[ESTIMATION]'), 'organisation : budget estimé s\'il manque')
check(evP('ev-03').includes('- 09:15 — Ouverture (Claire Dubois (DG) ; Micro, vidéoprojecteur)') && evP('ev-03').includes('Heure;Duree;Sequence'), 'conducteur : programme reformulé, CSV')
check(evt('ev-03').fields.find(f => f.key === 'PROGRAMME').preset({}, 'fr').length === 8, 'conducteur : déroulé type')
const comm = evP('ev-04')
check(comm.includes('Save the date (J-60') && comm.includes('Rappel (J-1)') && !comm.includes('Remerciement (J+1') && comm.includes('ne plus recevoir de messages'), 'communication : règles des messages cochés, désinscription pour l\'externe')
check(!evP('ev-04', { PUBLIC_EVENT: ['collaborateurs'] }).includes('ne plus recevoir'), 'communication interne : pas de ligne de désinscription')
const bil = evP('ev-05')
check(bil.includes('- Présents : prévu 120, réel 104') && bil.includes('Classe les commentaires par thème') && !bil.includes('Aspects à évaluer'), 'bilan : indicateurs, commentaires, aspects masqués')
const quest = evP('ev-05', { BILAN_MODE: 'questionnaire' })
check(quest.includes('recommandation (0 à 10) en premier') && !quest.includes('<resultats>'), 'questionnaire : questions, pas de résultats')
check(validatePrompt(evt('ev-05'), { ...getInitialValues(evt('ev-05'), 'fr'), ...CASES['ev-05'], INDICATEURS_EVENT: [] }, 'fr').some(e => e.key === 'INDICATEURS_EVENT'), 'bilan : indicateurs obligatoires en mode analyse')

console.log('\n== Vie perso')
const perso = id => DOMAINS.find(d => d.id === 'perso').templates.find(t => t.id === id)
const peP = (id, extra = {}) => buildPrompt(perso(id), { ...getInitialValues(perso(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const fete = peP('pe-01')
check(fete.includes('Propose 3 thèmes') && fete.includes('petits objets avalables') && fete.includes('arachide') && fete.includes('Ton chaleureux et simple'), 'fête d\'enfant : thèmes proposés, sécurité, allergies, ton')
check(!peP('pe-01', { OCCASION: 'cremaillere', ENFANTS: 0 }).includes('avalables'), 'crémaillère sans enfants : pas de règle enfants')
check(peP('pe-02').includes('qui apporte quoi') && peP('pe-02').includes('plan de table'), 'repas partagé : répartition et plan de table')
const frigo = peP('pe-03')
check(frigo.includes('Propose 3 idées de plats') && frigo.includes('portions adaptées pour les enfants') && frigo.includes('cuisson à cœur') && !frigo.includes('ordre de préparation'), 'cuisine frigo : idées, portions enfants, sécurité')
check(validatePrompt(perso('pe-03'), { ...getInitialValues(perso('pe-03'), 'fr'), DEPART: 'plat' }, 'fr').some(e => e.key === 'PLAT'), 'cuisine : plat obligatoire si « idée de plat »')
const vac = peP('pe-04')
check(vac.includes('Propose 3 destinations') && vac.includes('[À VÉRIFIER]') && vac.includes('siestes'), 'vacances : destinations, prix à vérifier, enfants')
check(getInitialValues(perso('pe-04'), 'fr').INFOS === 'web', 'vacances : recherche web autorisée par défaut')
check(peP('pe-05').includes('classées par type (objet') && peP('pe-05').includes('ce que la personne a déjà'), 'cadeau : types mélangés, pas de doublon')
const dem = peP('pe-06')
check(dem.includes('école, cantine') && dem.includes('carte grise') && dem.includes('dépôt de garantie') && dem.includes('animaux le jour J'), 'déménagement : enfants, changement de ville, locataire, animaux')

console.log('\n== Carrière & emploi')
const car = id => DOMAINS.find(d => d.id === 'carriere').templates.find(t => t.id === id)
const caP = (id, extra = {}) => buildPrompt(car(id), { ...getInitialValues(car(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const cv = caP('ca-01')
check(cv.includes('mots-clés de l\'offre absents') && cv.includes('Format compatible ATS') && cv.includes('[À COMPLÉTER') && cv.includes('âge, à la photo'), 'CV adapté : mots-clés, ATS, rien d\'inventé, non-discrimination')
check(!caP('ca-01', { OBJECTIF_CV: 'ameliorer' }).includes('<offre>') && validatePrompt(car('ca-01'), { ...getInitialValues(car('ca-01'), 'fr'), ...CASES['ca-01'], OFFRE_EMPLOI: '' }, 'fr').some(e => e.key === 'OFFRE_EMPLOI'), 'CV : offre obligatoire seulement pour « adapter »')
check(caP('ca-01', { NIVEAU_CA: 'reconversion' }).includes('compétences transférables'), 'CV reconversion : compétences transférables d\'abord')
check(caP('ca-02').includes('3 temps') && caP('ca-02', { TYPE_LETTRE: 'mail' }).includes('120 mots') && caP('ca-02', { TYPE_LETTRE: 'spontanee' }).includes('besoin probable'), 'lettre : 3 temps, mail court, spontanée')
const sim = caP('ca-03', { MODE_PREP: 'simulation' })
check(caP('ca-03').includes('méthode STAR') && caP('ca-03').includes('inquiétudes') && sim.includes('une seule question à la fois') && !sim.includes('STAR'), 'entretien : fiche STAR ou simulation')
const sal = caP('ca-04')
check(sal.includes('Mon minimum acceptable, confidentiel') && sal.includes('ne le révèle pas') && sal.includes('[À VÉRIFIER') && sal.includes('qui annonce un chiffre'), 'salaire : minimum confidentiel, chiffres à vérifier, stratégie nouveau poste')
check(caP('ca-04', { SITUATION_SAL: 'augmentation' }).includes('le bon moment pour demander') && !caP('ca-04', { SITUATION_SAL: 'augmentation' }).includes('Salaire proposé'), 'augmentation : stratégie interne, pas de salaire proposé')
check(caP('ca-05').includes('220 caractères') && caP('ca-05', { OBJECTIF_LI: 'freelance' }).includes('problèmes de mes clients'), 'LinkedIn : titres, cas indépendant')

console.log('\n== Données & tableurs')
const dat = id => DOMAINS.find(d => d.id === 'donnees').templates.find(t => t.id === id)
const dtP = (id, extra = {}) => buildPrompt(dat(id), { ...getInitialValues(dat(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
const fx = dtP('dt-01')
check(fx.includes('séparateur « ; »') && fx.includes('- A · Date (date), ex. : 15/03/2026') && !fx.includes('2019 ou antérieur'), 'formule : langue de l\'outil, structure rendue, Excel récent')
check(dtP('dt-01', { VERSION_EXCEL: 'ancien' }).includes('pas de fonctions matricielles dynamiques') && !dtP('dt-01', { OUTIL: 'sheets' }).includes('Version d\'Excel'), 'formule : règle vieil Excel, pas de version pour Sheets')
check(dtP('dt-02').includes('demande de confirmation') && dtP('dt-02').includes('.xlsm') && !dtP('dt-02', { LANGAGE_MACRO: 'python' }).includes('.xlsm'), 'macro : garde-fou, .xlsm pour VBA seulement')
check(dtP('dt-03').includes('outil d\'exécution de code') && dtP('dt-03').includes('formule qui permet de le revérifier'), 'analyse : calculs montrés et vérifiables')
check(validatePrompt(dat('dt-03'), { ...getInitialValues(dat('dt-03'), 'fr'), QUESTIONS_DONNEES: 'x', APPROCHE: 'guider' }, 'fr').length === 0 && dtP('dt-03', { APPROCHE: 'guider', EXTRAIT: '' }).includes('n\'avance aucun chiffre'), 'analyse guidée : données facultatives, aucun chiffre')
check(dtP('dt-04').includes('6 indicateurs au maximum') && dtP('dt-04').includes('Sépare toujours les données brutes'), 'tableau de bord : 6 indicateurs, données séparées')
check(dtP('dt-05').includes('index utiles') && dtP('dt-05').includes('Jamais de DELETE') && !dtP('dt-05', { VOLUME_SQL: 'petit' }).includes('index utiles'), 'SQL : index si gros volume, garde-fous')
check(dtP('dt-06').includes('travailler sur une copie') && dtP('dt-06').includes('lequel garder'), 'nettoyage : copie, doublons')

console.log('\n== Apprendre & former')
const app = id => DOMAINS.find(d => d.id === 'apprendre').templates.find(t => t.id === id)
const apP = (id, extra = {}) => buildPrompt(app(id), { ...getInitialValues(app(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
check(apP('ap-01').includes('en une phrase, puis simplement') && apP('ap-01').includes('Mon métier : boulangère') && apP('ap-01').includes('« Réponses »'), 'notion : 3 niveaux, métier, réponses à la fin')
check(apP('ap-02').includes('intervalles croissants') && apP('ap-02').includes('test de rappel') && apP('ap-02', { DATE_EXAMEN: '' }).includes('pose-moi la question'), 'révisions : répétition espacée, rappel, date manquante')
check(apP('ap-03').includes('un tiers de QCM') && apP('ap-03', { TYPE_REVISION: 'flashcards', FORMAT: 'CSV' }).includes('Question;Réponse') && !apP('ap-03', { TYPE_REVISION: 'fiche' }).includes('10 questions'), 'quiz : répartition, CSV Anki, fiche sans nombre de questions')
const tut = apP('ap-04')
check(tut.includes('Niveau scolaire : 5e') && tut.includes('ne rédige pas un devoir') && tut.includes('Jamais plus d\'une question par message'), 'tuteur : scolaire, pas de devoir fait, une question à la fois')
check(apP('ap-04', { MODE_TUTEUR: 'socratique' }).includes('après 3 essais'), 'tuteur socratique : réponse après 3 essais')
check(apP('ap-05').includes('verbes observables') && apP('ap-05').includes('20 minutes d\'exposé'), 'formation : objectifs observables, 20 min max d\'exposé')

console.log('\n== Management & RH')
const mg = id => DOMAINS.find(d => d.id === 'management').templates.find(t => t.id === id)
const mrP = (id, extra = {}) => buildPrompt(mg(id), { ...getInitialValues(mg(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
check(mrP('mr-01').includes('« H/F »') && mrP('mr-01').includes('5 compétences indispensables au maximum') && mrP('mr-01', { LIVRABLE_MR: 'annonce' }).includes('une fourchette augmente'), 'fiche de poste : inclusive, prérequis limités, rappel salaire')
check(!mrP('mr-01', { LIVRABLE_MR: 'annonce', CONDITIONS: 'CDI, 45 k€' }).includes('une fourchette augmente'), 'annonce avec salaire : pas de rappel')
check(mrP('mr-02').includes('objectifs SMART') && mrP('mr-02').includes('Réduire le délai de réponse à 4 h (résultat : 5 h)') && mrP('mr-02', { COTE: 'collaborateur' }).includes('auto-évaluation'), 'entretien annuel : bilan, SMART, côté collaborateur')
check(mrP('mr-02', { TYPE_ENTRETIEN_MR: 'professionnel' }).includes('ne porte pas sur l\'évaluation'), 'entretien professionnel : pas d\'évaluation')
check(mrP('mr-03').includes('méthode DESC') && mrP('mr-03').includes('étape plus formelle') && mrP('mr-03').includes('conseil juridique'), 'retour difficile : DESC, antécédents, cadre légal')
check(mrP('mr-04').includes('30-60-90') && mrP('mr-04').includes('visio quotidiens'), 'intégration : 30-60-90, à distance')
check(mrP('mr-05', { OBJECTIF_REUNION: 'informer' }).includes('un mail suffirait') && !mrP('mr-05').includes('un mail suffirait'), 'réunion : mail proposé pour informer seulement')
check(mrP('mr-06', { MODE_EVAL: 'comparer' }).includes('## Candidat A') && mrP('mr-06', { MODE_EVAL: 'comparer' }).includes('Ne désigne pas de « gagnant »') && mrP('mr-06').includes('questions comportementales'), 'évaluer : grille ou comparaison équitable')

console.log('\n== Tâches isolées (VT-06, GP-05, CR-06, PE-07)')
const any = id => DOMAINS.flatMap(d => d.templates).find(t => t.id === id)
const anyP = (id, extra = {}) => buildPrompt(any(id), { ...getInitialValues(any(id), 'fr'), ...CASES[id], ...extra }, { locale: 'fr' })
check(anyP('vt-06').includes('Formation × 1 : 800 € (option)') && anyP('vt-06').includes('au moins 2 options') && !anyP('vt-06').includes('tableau de conformité'), 'proposition : lignes de prix, options, pas de conformité hors appel d\'offres')
check(anyP('vt-06', { TYPE_PROPOSITION: 'appel-offres', CAHIER_CHARGES: 'Exigence 1' }).includes('tableau de conformité'), 'appel d\'offres : tableau de conformité')
check(anyP('gp-05').includes('Retard du prestataire (cause : Équipe réduite ; conséquence : Lancement décalé)') && anyP('gp-05').includes('matrice probabilité × impact') && anyP('gp-05', { FORMAT: 'CSV' }).includes('ID;Catégorie;Risque'), 'risques : registre, matrice, CSV')
check(anyP('cr-06').includes('150 mots par minute') && anyP('cr-06').includes('Pas de visage à l\'écran') && anyP('cr-06').includes('changement de plan toutes les 2 à 4 secondes'), 'script vidéo : durée, moyens, rythme Short')
check(anyP('pe-07').includes('[N° de client]') && anyP('pe-07').includes('[À VÉRIFIER') && anyP('pe-07').includes('blocs expéditeur et destinataire') && !anyP('pe-07', { ENVOI: 'mail' }).includes('blocs expéditeur'), 'courrier : cases à compléter, pas de loi de mémoire, recommandé')

console.log('\n== Gantt (GP-02) et réseaux sociaux (RD-04)')
const gpG = tpl('gp-02')
const ganttBase = { ...getInitialValues(gpG, 'fr'), ...CASES['gp-02'], FORMAT: 'TABLEAU_GANTT', UNITE: 'jours-ouvres' }
check(validatePrompt(gpG, { ...ganttBase, DATE_DEBUT: '' }, 'fr').some(e => e.key === 'DATE_DEBUT'), 'Gantt : date de démarrage obligatoire')
check(!validatePrompt(gpG, { ...ganttBase, FORMAT: 'TABLEAU', DATE_DEBUT: '' }, 'fr').some(e => e.key === 'DATE_DEBUT'), 'tableau seul : date toujours facultative')
const ganttP = buildPrompt(gpG, { ...ganttBase, DATE_DEBUT: '2027-01-04' }, { locale: 'fr' })
check(ganttP.includes('de type « gantt »') && ganttP.includes('excludes weekends') && ganttP.includes('| ID | Tâche') && !ganttP.includes('flowchart LR'), 'Tableau + Gantt : tableau, Gantt, week-ends exclus, pas de réseau PERT')
check(buildPrompt(gpG, { ...ganttBase, DATE_DEBUT: '2027-01-04', UNITE: 'semaines' }, { locale: 'fr' }).includes('1 semaine = 5 jours ouvrés'), 'Gantt en semaines : conversion en jours')
const rdP = DOMAINS.find(d => d.id === 'redaction').templates.find(t => t.id === 'rd-04')
const pub = extra => buildPrompt(rdP, { ...getInitialValues(rdP, 'fr'), ...CASES['rd-04'], ...extra }, { locale: 'fr' })
check(pub({ RESEAU: 'linkedin' }).includes('un post LinkedIn') && pub({ RESEAU: 'linkedin' }).includes('1 300 caractères'), 'post LinkedIn : longueur LinkedIn')
check(pub({ RESEAU: 'x' }).includes('280 caractères') && !pub({ RESEAU: 'x' }).includes('1 300'), 'post X : 280 caractères, pas de règle LinkedIn')
check(!pub({ TYPE_PUBLI: 'article' }).includes('Réseau social'), 'article : pas de réseau social')

console.log('\n== Prompt sur mesure')
const { CUSTOM_TEMPLATE: sm, getTemplate } = await import('../app/data/prompts/index.js')
const smBase = getInitialValues(sm, 'fr')
const smP = (extra, locale = 'fr') => buildPrompt(sm, { ...getInitialValues(sm, locale), OBJECTIF_SM: 'Réduire les retours clients', ...extra }, { locale })
check(getTemplate('sur-mesure')?.template === sm && !DOMAINS.some(d => d.templates.includes(sm)), 'trouvé par son id, absent des domaines de l\'accueil')
check(validatePrompt(sm, smBase, 'fr').some(e => e.key === 'OBJECTIF_SM'), 'partir de zéro : objectif obligatoire')
const smAm = validatePrompt(sm, { ...smBase, DEMARCHE: 'ameliorer' }, 'fr').map(e => e.key)
check(smAm.includes('PROMPT_EXISTANT') && !smAm.includes('OBJECTIF_SM'), 'améliorer : prompt existant obligatoire, objectif non')
check(smP({ ROLE: 'nutritionniste du sport' }).includes('Ton rôle : nutritionniste du sport') && smP({ ROLE: '' }).includes('choisis la spécialité la plus pertinente'), 'rôle libre ou choisi par l\'IA')
check(smP({ ROLE: 'manager' }).includes('Tu es un manager expérimenté') && !smP({ ROLE: 'manager' }).includes('Ton rôle :'), 'rôle de la bibliothèque : son texte complet')
const smSteps = smP({ ETAPES: [{ texte: 'identifier les causes' }, { texte: 'chiffrer' }], QUESTIONS_DABORD: true })
check(/1\. Si un point flou[\s\S]*2\. Reformule[\s\S]*3\. Identifier les causes\n4\. Chiffrer/.test(smSteps) && !smSteps.includes('Choisis la démarche'), 'étapes de l\'utilisateur numérotées dans la tâche')
check(smP({ CRITERES: ['chiffré'], A_EVITER: ['jargon'] }).includes('- [ ] Chiffré') && smP({ A_EVITER: ['jargon'] }).includes('- À éviter : jargon.'), 'critères en contrôle qualité, points à éviter en contraintes')
check(smP({ TYPE_RESULTAT: 'analyser' }).includes('faits constatés de tes interprétations') && smP({ TYPE_RESULTAT: 'coder' }).includes('API qui existent') && !smP({}).includes('### CONTEXTE'), 'consignes propres au type de résultat')
check(smP({ MATIERE: [{ titre: 'Notes', contenu: 'Taille 45 %' }] }).includes('<element_1>\nTitre : Notes\nTaille 45 %\n</element_1>'), 'matière : un bloc balisé par élément')
const amel = smP({ DEMARCHE: 'ameliorer', PROMPT_EXISTANT: 'Écris un post.', FORMAT: 'TABLEAU', TON: 'formel', INFOS: 'ferme', ROLE: 'manager', CRITERES: ['chiffré'] })
check(amel.includes('expert en conception de prompts') && amel.includes('<prompt_actuel>\nÉcris un post.\n</prompt_actuel>') && amel.includes('FORMAT DE SORTIE : Texte rédigé') && !amel.includes('Ton : formel') && !amel.includes('Circuit fermé') && !amel.includes('manager expérimenté') && !amel.includes('Réduire les retours'), 'améliorer : rôle, format fixes, champs du mode zéro ignorés')
check(amel.includes('Ce que j\'attends des réponses : chiffré') && !amel.includes('- [ ] Chiffré'), 'améliorer : critères transmis comme attentes du futur prompt')
check(smP({ DEMARCHE: 'ameliorer', PROMPT_EXISTANT: 'Write a post.' }, 'en').includes('Do not answer the prompt'), 'améliorer : prompt anglais')
const smForm = getFormSteps(sm)
check(smForm[0].label.fr === 'Votre besoin' && smForm[1].fields.find(f => f.key === 'ROLE').type === 'combobox' && smForm[1].fields.find(f => f.key === 'ROLE').options.length >= 50, 'formulaire : « Votre besoin », rôle libre avec tous les rôles en suggestions')

console.log('\n== Types de livrables (filtre de l\'accueil)')
const { KIND_IDS } = await import('../app/data/prompts/kinds.js')
const allTemplates = DOMAINS.flatMap(d => d.templates)
check(allTemplates.every(tpl => Array.isArray(tpl.kinds) && tpl.kinds.length >= 1 && tpl.kinds.length <= 2 && tpl.kinds.every(k => KIND_IDS.includes(k))), 'chaque tâche a 1 ou 2 types valides')
check(KIND_IDS.every(k => allTemplates.some(tpl => tpl.kinds.includes(k))), 'chaque type a au moins une tâche')

console.log(failures ? `\n${failures} échec(s)` : '\nTous les tests passent.')
process.exit(failures ? 1 : 0)

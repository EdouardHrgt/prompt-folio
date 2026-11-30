/**
 * Test du moteur de prompts, sans Nuxt : `node scripts/test-prompts.mjs`
 * Génère des prompts d'exemple (FR + EN) dans scripts/output/ et vérifie la validation.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { DOMAINS } from '../app/data/prompts/index.js'
import { buildPrompt, validatePrompt, getInitialValues, getFormSteps, createItem, promptStats, fieldText } from '../app/utils/prompt-builder.js'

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

console.log('\n== Types de livrables (filtre de l\'accueil)')
const { KIND_IDS } = await import('../app/data/prompts/kinds.js')
const allTemplates = DOMAINS.flatMap(d => d.templates)
check(allTemplates.every(tpl => Array.isArray(tpl.kinds) && tpl.kinds.length >= 1 && tpl.kinds.length <= 2 && tpl.kinds.every(k => KIND_IDS.includes(k))), 'chaque tâche a 1 ou 2 types valides')
check(KIND_IDS.every(k => allTemplates.some(tpl => tpl.kinds.includes(k))), 'chaque type a au moins une tâche')

console.log(failures ? `\n${failures} échec(s)` : '\nTous les tests passent.')
process.exit(failures ? 1 : 0)

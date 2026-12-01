/**
 * DT-05 — Écrire (ou corriger, accélérer) une requête SQL.
 */
import { F } from '../fields.js'
import { noFakeData } from './fields.js'
import { filled, is, isNot, modeIs } from '../helpers.js'

const MOTEURS = ['PostgreSQL', 'MySQL / MariaDB', 'SQL Server', 'SQLite', 'Oracle', 'BigQuery', 'Snowflake']

const VOLUMES = [
  { value: 'petit', label: { fr: 'Petit (moins de 100 000 lignes)', en: 'Small (under 100,000 rows)' }, prompt: { fr: 'petit (moins de 100 000 lignes)', en: 'small (under 100,000 rows)' } },
  { value: 'moyen', label: { fr: 'Moyen', en: 'Medium' }, prompt: { fr: 'moyen (de 100 000 à quelques millions de lignes)', en: 'medium (100,000 to a few million rows)' } },
  { value: 'gros', label: { fr: 'Gros (des millions)', en: 'Large (millions)' }, prompt: { fr: 'gros (plusieurs millions de lignes ou plus)', en: 'large (several million rows or more)' } }
]

export default {
  id: 'dt-05',
  domain: 'donnees',
  kinds: ['coder', 'analyser'],
  icon: 'database',
  version: '1.0.0',
  slug: { fr: 'ecrire-une-requete-sql', en: 'write-a-sql-query' },
  title: { fr: 'Écrire une requête SQL', en: 'Write a SQL query' },
  summary: {
    fr: 'La requête adaptée à votre base, expliquée clause par clause, avec un jeu de test et les index conseillés.',
    en: 'The query suited to your database, explained clause by clause, with a test case and suggested indexes.'
  },

  roles: ['developpeur-bdd', 'analyste-donnees'],
  defaultRole: 'developpeur-bdd',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.combobox('MOTEUR_SQL', { fr: 'Base de données', en: 'Database' }, {
      required: true,
      placeholder: { fr: 'Ex. : PostgreSQL 16', en: 'E.g. PostgreSQL 16' },
      options: MOTEURS.map(m => ({ value: m, label: { fr: m, en: m } }))
    }),
    F.code('SCHEMA_SQL', { fr: 'Les tables', en: 'The tables' }, {
      help: { fr: 'Les CREATE TABLE, ou la liste des colonnes de chaque table.', en: 'The CREATE TABLE statements, or each table\'s columns.' },
      placeholder: { fr: 'CREATE TABLE commandes (\n  id SERIAL PRIMARY KEY,\n  client_id INT,\n  montant NUMERIC,\n  cree_le DATE\n);', en: 'CREATE TABLE orders (\n  id SERIAL PRIMARY KEY,\n  customer_id INT,\n  amount NUMERIC,\n  created_on DATE\n);' }
    }),
    F.textarea('BESOIN_SQL', { fr: 'Ce que vous voulez obtenir', en: 'What you want to get' }, {
      required: true,
      placeholder: { fr: 'Ex. : le chiffre d\'affaires par client sur les 12 derniers mois, les 10 premiers', en: 'E.g. revenue per customer over the last 12 months, top 10' }
    }),
    F.code('REQUETE_ACTUELLE', { fr: 'Requête actuelle', en: 'Current query' }, {
      help: { fr: 'Facultatif : si elle est lente ou donne un mauvais résultat.', en: 'Optional: if it is slow or gives the wrong result.' }
    }),
    F.choice('chips', 'VOLUME_SQL', { fr: 'Volume', en: 'Volume' }, VOLUMES)
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire une requête correcte d\'abord, lisible ensuite, performante enfin, adaptée exactement à mon moteur de base de données.',
      en: 'Your mission: write a query that is correct first, readable second, efficient third, suited exactly to my database engine.'
    },
    context: [
      { fr: 'Base de données : {{MOTEUR_SQL}}. Volume : {{VOLUME_SQL}}.', en: 'Database: {{MOTEUR_SQL}}. Volume: {{VOLUME_SQL}}.' }
    ],
    data: [
      { tag: { fr: 'besoin', en: 'need' }, items: [{ key: 'BESOIN_SQL', render: text => text.trim() }] },
      { tag: { fr: 'schema', en: 'schema' }, items: ['SCHEMA_SQL'] },
      { tag: { fr: 'requete_actuelle', en: 'current_query' }, items: ['REQUETE_ACTUELLE'] }
    ],
    task: [
      { fr: '1. Dis en 2 lignes ce qui ne va pas dans ma requête actuelle.', en: '1. Say in 2 lines what is wrong with my current query.', when: filled('REQUETE_ACTUELLE') },
      { fr: '2. Écris la requête, formatée et commentée.', en: '2. Write the query, formatted and commented.' },
      { fr: '3. Explique-la clause par clause.', en: '3. Explain it clause by clause.' },
      { fr: '4. Propose les index utiles et la manière de vérifier le plan d\'exécution.', en: '4. Suggest useful indexes and how to check the execution plan.', when: isNot('VOLUME_SQL', 'petit') },
      { fr: '5. Donne un jeu de test de 3 lignes par table, avec le résultat attendu.', en: '5. Give a 3-row test set per table, with the expected result.' }
    ],
    mode: [
      { fr: '- Uniquement les tables et colonnes fournies.', en: '- Only the tables and columns provided.', when: modeIs('FACTUEL') },
      { fr: '- Si le schéma est incomplet, choisis des noms de colonnes plausibles et étiquette chacun [HYPOTHÈSE].', en: '- If the schema is incomplete, choose plausible column names and label each [ASSUMPTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'La requête dans un bloc ```sql en tête ; puis l\'explication en liste courte.', en: 'The query in a ```sql block first; then the explanation as a short list.' }
    ],
    constraints: [
      { fr: '- Utilise la syntaxe et les fonctions propres à {{MOTEUR_SQL}} ; signale ce qui ne serait pas portable.', en: '- Use the syntax and functions specific to {{MOTEUR_SQL}}; flag anything that would not be portable.' },
      { fr: '- N\'invente aucune table ni colonne absente du schéma : signale ce qui manque.', en: '- Do not invent any table or column missing from the schema: flag what is missing.', when: filled('SCHEMA_SQL') },
      { fr: '- Pas de SELECT * dans la requête finale : liste les colonnes utiles.', en: '- No SELECT * in the final query: list the useful columns.' },
      { fr: '- Jamais de DELETE ni d\'UPDATE sans WHERE ; pour toute modification de données, encadre-la d\'une transaction et conseille une sauvegarde.', en: '- Never DELETE or UPDATE without WHERE; wrap any data change in a transaction and recommend a backup.' },
      { fr: '- Utilise des paramètres pour les valeurs venant d\'un utilisateur, jamais de concaténation.', en: '- Use parameters for values coming from a user, never concatenation.' },
      noFakeData
    ],
    quality: [
      { fr: '- [ ] Chaque colonne utilisée existe dans le schéma.', en: '- [ ] Every column used exists in the schema.', when: filled('SCHEMA_SQL') },
      { fr: '- [ ] Les jointures ne dupliquent pas de lignes par erreur.', en: '- [ ] Joins do not duplicate rows by mistake.' },
      { fr: '- [ ] Le jeu de test donne bien le résultat annoncé.', en: '- [ ] The test set really produces the stated result.' }
    ]
  }
}

/**
 * Champs et règles partagés du domaine Données & tableurs (niveau 2 de la bibliothèque de champs).
 * Outil, version d'Excel, langue de l'outil (noms de fonctions et séparateurs), structure et extrait des données.
 */
import { F } from '../fields.js'
import { all, is } from '../helpers.js'

const OUTILS = [
  { value: 'excel', label: { fr: 'Excel', en: 'Excel' }, prompt: { fr: 'Excel', en: 'Excel' } },
  { value: 'sheets', label: { fr: 'Google Sheets', en: 'Google Sheets' }, prompt: { fr: 'Google Sheets', en: 'Google Sheets' } },
  { value: 'calc', label: { fr: 'LibreOffice Calc', en: 'LibreOffice Calc' }, prompt: { fr: 'LibreOffice Calc', en: 'LibreOffice Calc' } }
]

const VERSIONS = [
  { value: 'recent', label: { fr: '365 / 2021 et plus récent', en: '365 / 2021 or newer' }, prompt: { fr: 'Microsoft 365 ou 2021 et plus récent (fonctions matricielles dynamiques disponibles)', en: 'Microsoft 365 or 2021 or newer (dynamic array functions available)' } },
  { value: 'ancien', label: { fr: '2019 ou antérieur', en: '2019 or older' }, prompt: { fr: '2019 ou antérieur (pas de FILTRE, RECHERCHEX, UNIQUE, LET…)', en: '2019 or older (no FILTER, XLOOKUP, UNIQUE, LET…)' } }
]

const LANGUES_OUTIL = [
  { value: 'fr', label: { fr: 'Français', en: 'French' }, prompt: { fr: 'français (noms de fonctions français, séparateur « ; », virgule décimale)', en: 'French (French function names, ";" separator, decimal comma)' } },
  { value: 'en', label: { fr: 'Anglais', en: 'English' }, prompt: { fr: 'anglais (noms de fonctions anglais, séparateur « , », point décimal)', en: 'English (English function names, "," separator, decimal point)' } }
]

const TYPES_COLONNE = [
  { value: 'texte', label: { fr: 'Texte', en: 'Text' } },
  { value: 'nombre', label: { fr: 'Nombre', en: 'Number' } },
  { value: 'montant', label: { fr: 'Montant', en: 'Amount' } },
  { value: 'date', label: { fr: 'Date', en: 'Date' } },
  { value: 'booleen', label: { fr: 'Oui / non', en: 'Yes / no' } }
]

const ANONYMISE = {
  fr: 'Anonymisez avant de coller : noms, e-mails, téléphones, montants sensibles.',
  en: 'Anonymise before pasting: names, emails, phone numbers, sensitive amounts.'
}

export const excel = is('OUTIL', 'excel')

export const DATA = {
  outil: (o = {}) => F.choice('segmented', 'OUTIL', { fr: 'Outil', en: 'Tool' }, OUTILS, o),
  version: (o = {}) => F.choice('chips', 'VERSION_EXCEL', { fr: 'Version d\'Excel', en: 'Excel version' }, VERSIONS, { showIf: excel, ...o }),
  langue: (o = {}) => F.choice('segmented', 'LANGUE_OUTIL', { fr: 'Langue de l\'outil', en: 'Tool language' }, LANGUES_OUTIL, {
    help: {
      fr: 'En français, Excel écrit RECHERCHEX et sépare par « ; » ; en anglais, XLOOKUP et « , ».',
      en: 'In French, Excel uses RECHERCHEX and ";" separators; in English, XLOOKUP and ",".'
    },
    ...o
  }),
  structure: (o = {}) => F.table('STRUCTURE', { fr: 'Structure des données', en: 'Data structure' }, [
    F.text('colonne', { fr: 'Colonne', en: 'Column' }, { placeholder: { fr: 'A', en: 'A' } }),
    F.text('nom', { fr: 'Nom', en: 'Name' }, { required: true, placeholder: { fr: 'Date de vente', en: 'Sale date' } }),
    F.choice('select', 'type', { fr: 'Type', en: 'Type' }, TYPES_COLONNE),
    F.text('exemple', { fr: 'Exemple', en: 'Example' }, { placeholder: { fr: '15/03/2026', en: '2026-03-15' } })
  ], {
    max: 30,
    help: { fr: 'Une ligne par colonne de la feuille.', en: 'One row per column of the sheet.' },
    addLabel: { fr: 'Ajouter une colonne', en: 'Add a column' },
    presetLabel: { fr: 'Partir d\'un exemple', en: 'Start from an example' },
    preset: (v, locale) => [
      ['A', 'Date', 'Date', 'date', '15/03/2026', '2026-03-15'],
      ['B', 'Région', 'Region', 'texte', 'Nord', 'North'],
      ['C', 'Montant', 'Amount', 'montant', '1 250,00', '1,250.00']
    ].map(([colonne, fr, en, type, exFr, exEn]) => ({ colonne, nom: locale === 'en' ? en : fr, type, exemple: locale === 'en' ? exEn : exFr })),
    ...o
  }),
  extrait: (o = {}) => F.code('EXTRAIT', { fr: 'Extrait des données', en: 'Data sample' }, {
    help: { fr: `Quelques lignes copiées depuis la feuille (CSV ou colonnes). ${ANONYMISE.fr}`, en: `A few rows copied from the sheet (CSV or columns). ${ANONYMISE.en}` },
    placeholder: { fr: 'Date;Région;Montant\n15/03/2026;Nord;1250', en: 'Date,Region,Amount\n2026-03-15,North,1250' },
    ...o
  })
}

export const ANONYMISE_NOTE = ANONYMISE

/** Rendu de la structure dans le prompt : « - A · Date (date), ex. : 15/03/2026 ». */
export const renderStructure = (rows, v, locale) => rows
  .filter(r => r.nom?.trim())
  .map(r => {
    const type = TYPES_COLONNE.find(t => t.value === r.type)?.label[locale] ?? ''
    const ex = r.exemple?.trim() ? `, ${locale === 'fr' ? 'ex. :' : 'e.g.'} ${r.exemple.trim()}` : ''
    return `- ${r.colonne?.trim() ? `${r.colonne.trim()} · ` : ''}${r.nom.trim()}${type ? ` (${type.toLowerCase()})` : ''}${ex}`
  }).join('\n')

/** Bloc DONNÉES « tableur » commun : outil, version, langue, structure, extrait. */
export const sheetData = [
  { tag: { fr: 'outil', en: 'tool' }, items: ['OUTIL', 'VERSION_EXCEL', 'LANGUE_OUTIL'] },
  { tag: { fr: 'structure', en: 'structure' }, items: [{ key: 'STRUCTURE', render: renderStructure }, 'EXTRAIT'] }
]

/** Règles communes : langue de l'outil, fonctions existantes, pas de données fictives. */
export const toolLanguageRule = {
  fr: '- Écris les formules dans la langue de l\'outil indiquée ({{LANGUE_OUTIL}}), prêtes à coller.',
  en: '- Write formulas in the stated tool language ({{LANGUE_OUTIL}}), ready to paste.'
}
export const existingFunctionsRule = {
  fr: '- N\'utilise que des fonctions qui existent dans cet outil et cette version ; en cas de doute, écris [À VÉRIFIER : …].',
  en: '- Only use functions that exist in this tool and version; if unsure, write [TO CHECK: …].'
}
export const oldExcelRule = {
  fr: '- Excel 2019 ou antérieur : pas de fonctions matricielles dynamiques (FILTRE, UNIQUE, TRIER, RECHERCHEX, LET, LAMBDA).',
  en: '- Excel 2019 or older: no dynamic array functions (FILTER, UNIQUE, SORT, XLOOKUP, LET, LAMBDA).',
  when: all(excel, is('VERSION_EXCEL', 'ancien'))
}
export const noFakeData = {
  fr: '- Ne présente jamais de données inventées comme des résultats ; un exemple illustratif est étiqueté [EXEMPLE].',
  en: '- Never present invented data as results; an illustrative example is labelled [EXAMPLE].'
}

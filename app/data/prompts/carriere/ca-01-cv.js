/**
 * CA-01 — Adapter son CV à une offre, ou l'améliorer en général.
 */
import { F } from '../fields.js'
import { CAREER, noCliches, noInvention, nonDiscrimination, PRIVACY_NOTE, reconversion } from './fields.js'
import { all, is, modeIs } from '../helpers.js'

const OBJECTIFS = [
  {
    value: 'adapter',
    label: { fr: 'Adapter mon CV à cette offre', en: 'Tailor my CV to this job ad' },
    hint: { fr: 'Correspondance, mots-clés, réécriture ciblée', en: 'Match, keywords, targeted rewrite' },
    prompt: { fr: 'adapter mon CV à l\'offre décrite dans <offre>', en: 'tailor my CV to the job ad in <job_ad>' }
  },
  {
    value: 'ameliorer',
    label: { fr: 'Améliorer mon CV en général', en: 'Improve my CV in general' },
    hint: { fr: 'Clarté, impact, structure', en: 'Clarity, impact, structure' },
    prompt: { fr: 'améliorer mon CV pour le poste visé', en: 'improve my CV for the target role' }
  }
]

const PAGES = [
  { value: '1', label: { fr: '1 page', en: '1 page' }, prompt: { fr: '1 page', en: '1 page' } },
  { value: '2', label: { fr: '2 pages', en: '2 pages' }, prompt: { fr: '2 pages au maximum', en: '2 pages at most' } }
]

const adapter = is('OBJECTIF_CV', 'adapter')
const ameliorer = is('OBJECTIF_CV', 'ameliorer')
const ats = v => v.ATS === true

export default {
  id: 'ca-01',
  domain: 'carriere',
  kinds: ['rediger', 'analyser'],
  icon: 'file-user',
  version: '1.0.0',
  slug: { fr: 'adapter-son-cv', en: 'tailor-your-cv' },
  title: { fr: 'Adapter son CV à une offre', en: 'Tailor your CV to a job ad' },
  summary: {
    fr: 'Diagnostic de correspondance, mots-clés manquants, expériences réécrites en réalisations : un CV ciblé, sans rien inventer.',
    en: 'Match diagnosis, missing keywords, experience rewritten as achievements: a targeted CV, with nothing invented.'
  },

  roles: ['recruteur', 'coach-carriere'],
  defaultRole: 'recruteur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'OBJECTIF_CV', { fr: 'Ce que vous voulez', en: 'What you want' }, OBJECTIFS),
    CAREER.poste(),
    CAREER.secteur(),
    CAREER.niveau(),
    F.textarea('CV_ACTUEL', { fr: 'Votre CV actuel', en: 'Your current CV' }, {
      required: true,
      help: { fr: `Collez le contenu de votre CV. ${PRIVACY_NOTE.fr}`, en: `Paste the content of your CV. ${PRIVACY_NOTE.en}` }
    }),
    CAREER.offre({ required: true, showIf: adapter }),
    F.choice('chips', 'PAGES', { fr: 'Longueur du CV', en: 'CV length' }, PAGES),
    F.toggle('ATS', { fr: 'Compatible logiciels de tri (ATS)', en: 'ATS-friendly' }, {
      default: true,
      help: { fr: 'Les grandes entreprises trient souvent les CV avec un logiciel : mise en page simple, mots-clés repris de l\'offre.', en: 'Large companies often screen CVs with software: simple layout, keywords taken from the ad.' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : rendre mon CV convaincant pour un recruteur qui le lit en 30 secondes, en ne gardant que ce qui est vrai et utile pour ce poste.',
      en: 'Your mission: make my CV convincing for a recruiter who reads it in 30 seconds, keeping only what is true and useful for this role.'
    },
    context: [
      { fr: 'Je veux {{OBJECTIF_CV}}. Mon CV actuel est dans <cv>.', en: 'I want to {{OBJECTIF_CV}}. My current CV is in <cv>.' }
    ],
    data: [
      { tag: { fr: 'candidature', en: 'application' }, items: ['POSTE_VISE', 'SECTEUR_CA', 'NIVEAU_CA', 'PAGES'] },
      { tag: { fr: 'cv', en: 'cv' }, items: [{ key: 'CV_ACTUEL', render: text => text.trim() }] },
      { tag: { fr: 'offre', en: 'job_ad' }, items: [{ key: 'OFFRE_EMPLOI', render: text => text.trim() }] }
    ],
    task: [
      {
        fr: '1. Diagnostic : la correspondance entre mon CV et l\'offre (forte, moyenne ou faible), les exigences de l\'offre couvertes, et celles qui ne le sont pas.',
        en: '1. Diagnosis: how well my CV matches the ad (strong, medium or weak), the requirements covered, and those that are not.',
        when: adapter
      },
      {
        fr: '1. Diagnostic : ce qu\'un recruteur retient de mon CV en 30 secondes, ce qui fait douter, ce qui manque pour le poste visé.',
        en: '1. Diagnosis: what a recruiter takes from my CV in 30 seconds, what raises doubts, what is missing for the target role.',
        when: ameliorer
      },
      { fr: '2. Liste les mots-clés de l\'offre absents de mon CV, et dis où les placer s\'ils correspondent à mon expérience réelle.', en: '2. List the keywords from the ad missing from my CV, and say where to place them if they match my real experience.', when: adapter },
      { fr: '2. Liste les mots-clés attendus pour ce poste qui manquent dans mon CV.', en: '2. List the keywords expected for this role that are missing from my CV.', when: ameliorer },
      {
        fr: '3. Réécris chaque expérience en réalisations : un verbe d\'action, ce que j\'ai fait, le résultat chiffré quand je l\'ai fourni.',
        en: '3. Rewrite each experience as achievements: an action verb, what I did, the quantified result when I provided it.'
      },
      { fr: '4. Propose le titre du CV et une accroche de 2 à 3 lignes.', en: '4. Suggest the CV headline and a 2-to-3-line summary.' },
      { fr: '5. Recommande l\'ordre des rubriques et ce qu\'il faut raccourcir ou retirer.', en: '5. Recommend the order of sections and what to shorten or remove.' },
      { fr: '6. Donne le CV complet réécrit, prêt à mettre en page.', en: '6. Give the complete rewritten CV, ready to lay out.' }
    ],
    mode: [
      {
        fr: '- Uniquement ce qui figure dans mon CV et dans l\'offre.',
        en: '- Only what is in my CV and in the ad.',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Appuie-toi sur mon CV et l\'offre ; tes interprétations (ce que le recruteur attend vraiment, par exemple) sont étiquetées [HYPOTHÈSE].',
        en: '- Build on my CV and the ad; your interpretations (what the recruiter really expects, for example) are labelled [ASSUMPTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Les sections dans l\'ordre de la tâche, avec des titres ; le CV final dans un bloc à part, rubrique par rubrique.', en: 'Sections in task order, with headings; the final CV in a separate block, section by section.' }
    ],
    constraints: [
      noInvention,
      noCliches,
      nonDiscrimination,
      {
        fr: '- Reconversion : mets en avant les compétences transférables avant l\'historique des postes.',
        en: '- Career change: put transferable skills before the job history.',
        when: reconversion
      },
      { fr: '- Le CV final tient en {{PAGES}}.', en: '- The final CV fits in {{PAGES}}.' },
      {
        fr: '- Format compatible ATS : pas de tableau, de colonnes, d\'images ni de pictogrammes ; titres de rubriques standards ; mots-clés de l\'offre repris tels quels quand ils sont vrais.',
        en: '- ATS-friendly format: no tables, columns, images or icons; standard section titles; keywords from the ad used verbatim when true.',
        when: all(ats, adapter)
      },
      {
        fr: '- Format compatible ATS : pas de tableau, de colonnes, d\'images ni de pictogrammes ; titres de rubriques standards.',
        en: '- ATS-friendly format: no tables, columns, images or icons; standard section titles.',
        when: all(ats, ameliorer)
      }
    ],
    quality: [
      { fr: '- [ ] Aucune expérience, compétence ni chiffre n\'a été ajouté.', en: '- [ ] No experience, skill or figure has been added.' },
      { fr: '- [ ] Chaque exigence de l\'offre est traitée ou signalée comme manquante.', en: '- [ ] Every requirement in the ad is addressed or flagged as missing.', when: adapter },
      { fr: '- [ ] Chaque ligne d\'expérience commence par un verbe d\'action.', en: '- [ ] Every experience line starts with an action verb.' }
    ]
  }
}

/**
 * CA-05 — Optimiser son profil LinkedIn selon son objectif (emploi, chasse, freelance, visibilité).
 */
import { F } from '../fields.js'
import { CAREER, noCliches, noInvention, nonDiscrimination, PRIVACY_NOTE } from './fields.js'
import { filled, is, modeIs } from '../helpers.js'

const OBJECTIFS = [
  { value: 'emploi', label: { fr: 'Trouver un emploi', en: 'Find a job' }, prompt: { fr: 'trouver un emploi', en: 'find a job' } },
  { value: 'chasse', label: { fr: 'Être chassé', en: 'Be headhunted' }, prompt: { fr: 'être repéré par des recruteurs', en: 'be spotted by recruiters' } },
  { value: 'freelance', label: { fr: 'Développer mon activité', en: 'Grow my business' }, prompt: { fr: 'trouver des clients pour mon activité d\'indépendant', en: 'find clients for my freelance business' } },
  { value: 'visibilite', label: { fr: 'Visibilité / expertise', en: 'Visibility / expertise' }, prompt: { fr: 'être reconnu comme expert dans mon domaine', en: 'be recognised as an expert in my field' } }
]

const freelance = is('OBJECTIF_LI', 'freelance')

export default {
  id: 'ca-05',
  domain: 'carriere',
  kinds: ['rediger', 'convaincre'],
  icon: 'id-card',
  version: '1.0.0',
  slug: { fr: 'optimiser-son-profil-linkedin', en: 'optimise-your-linkedin-profile' },
  title: { fr: 'Optimiser son profil LinkedIn', en: 'Optimise your LinkedIn profile' },
  summary: {
    fr: 'Titre, section « Infos », expériences et compétences réécrits pour votre objectif, plus des idées de publications pour démarrer.',
    en: 'Headline, About section, experience and skills rewritten for your goal, plus post ideas to get started.'
  },

  roles: ['ghostwriter-linkedin', 'recruteur', 'coach-carriere'],
  defaultRole: 'ghostwriter-linkedin',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: ['direct', 'chaleureux', 'formel', 'inspirant'] },

  fields: [
    F.choice('chips', 'OBJECTIF_LI', { fr: 'Votre objectif', en: 'Your goal' }, OBJECTIFS),
    CAREER.poste({
      label: { fr: 'Poste ou activité visés', en: 'Target role or business' },
      placeholder: { fr: 'Ex. : consultante UX freelance pour les PME', en: 'E.g. freelance UX consultant for SMEs' }
    }),
    CAREER.secteur(),
    F.textarea('PROFIL_ACTUEL', { fr: 'Votre profil actuel', en: 'Your current profile' }, {
      required: true,
      help: { fr: `Collez votre titre, votre section « Infos » et vos expériences. ${PRIVACY_NOTE.fr}`, en: `Paste your headline, About section and experience. ${PRIVACY_NOTE.en}` }
    }),
    F.tags('MOTS_CLES_LI', { fr: 'Mots-clés visés', en: 'Target keywords' }, {
      help: { fr: 'Les termes que tapent les recruteurs ou vos clients pour trouver quelqu\'un comme vous.', en: 'The terms recruiters or clients type to find someone like you.' },
      placeholder: { fr: 'Ex. : UX design, Figma, tests utilisateurs', en: 'E.g. UX design, Figma, user testing' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : réécrire mon profil LinkedIn pour qu\'il serve mon objectif, qu\'il soit trouvé grâce aux bons mots-clés et qu\'il donne envie de me contacter.',
      en: 'Your mission: rewrite my LinkedIn profile so it serves my goal, gets found through the right keywords and makes people want to contact me.'
    },
    context: [
      { fr: 'Mon objectif sur LinkedIn : {{OBJECTIF_LI}}. Mon profil actuel est dans <profil>.', en: 'My goal on LinkedIn: {{OBJECTIF_LI}}. My current profile is in <profile>.' }
    ],
    data: [
      { tag: { fr: 'cible', en: 'target' }, items: ['POSTE_VISE', 'SECTEUR_CA', 'MOTS_CLES_LI'] },
      { tag: { fr: 'profil', en: 'profile' }, items: [{ key: 'PROFIL_ACTUEL', render: text => text.trim() }] }
    ],
    task: [
      { fr: '1. Dis en 3 points ce que mon profil actuel fait bien et ce qui freine mon objectif.', en: '1. Say in 3 points what my current profile does well and what holds back my goal.' },
      { fr: '2. Propose 3 titres de profil différents, de 220 caractères au maximum, avec les mots-clés importants au début.', en: '2. Suggest 3 different headlines, 220 characters at most, with the important keywords first.' },
      {
        fr: '3. Réécris la section « Infos » : une accroche dans les 2 premières lignes (visibles sans cliquer), mes preuves, puis un appel à l\'action clair.',
        en: '3. Rewrite the About section: a hook in the first 2 lines (visible without clicking), my evidence, then a clear call to action.'
      },
      { fr: '4. Reformule chaque expérience en 2 à 4 réalisations concrètes.', en: '4. Rephrase each experience as 2 to 4 concrete achievements.' },
      { fr: '5. Liste les 10 compétences à afficher, dans l\'ordre de priorité.', en: '5. List the 10 skills to display, in order of priority.' },
      { fr: '6. Propose 3 idées de publications pour démarrer, chacune avec son accroche.', en: '6. Suggest 3 post ideas to get started, each with its hook.' }
    ],
    mode: [
      { fr: '- Uniquement ce qui figure dans mon profil actuel.', en: '- Only what is in my current profile.', when: modeIs('FACTUEL') },
      {
        fr: '- Appuie-toi sur mon profil actuel ; tes suggestions de positionnement sont étiquetées [SUGGESTION].',
        en: '- Build on my current profile; your positioning suggestions are labelled [SUGGESTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Une section par élément du profil, avec des titres ; chaque texte prêt à copier dans LinkedIn.', en: 'One section per profile element, with headings; each text ready to paste into LinkedIn.' }
    ],
    constraints: [
      noInvention,
      noCliches,
      nonDiscrimination,
      { fr: '- Utilise les mots-clés visés quand ils correspondent à mon expérience réelle : {{MOTS_CLES_LI}}.', en: '- Use the target keywords when they match my real experience: {{MOTS_CLES_LI}}.', when: filled('MOTS_CLES_LI') },
      {
        fr: '- Indépendant : la section « Infos » parle des problèmes de mes clients et de ce que j\'obtiens pour eux, avant de parler de moi.',
        en: '- Freelance: the About section talks about my clients\' problems and the results I get for them, before talking about me.',
        when: freelance
      },
      { fr: '- Section « Infos » : 2 600 caractères au maximum.', en: '- About section: 2,600 characters at most.' }
    ],
    quality: [
      { fr: '- [ ] Chaque titre fait 220 caractères au maximum.', en: '- [ ] Every headline is 220 characters at most.' },
      { fr: '- [ ] Rien n\'a été ajouté qui ne figure pas dans mon profil.', en: '- [ ] Nothing has been added that is not in my profile.' }
    ]
  }
}

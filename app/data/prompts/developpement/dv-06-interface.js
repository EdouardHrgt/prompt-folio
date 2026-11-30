/**
 * DV-06 — Concevoir ou améliorer une interface (UI/UX).
 * Trois démarches : créer un écran, auditer une interface existante, définir un parcours.
 * Chaque démarche affiche ses propres champs et ajoute ses propres étapes au prompt.
 */
import { F } from '../fields.js'
import { noInventedApi } from './fields.js'
import { all, filled, has, is, isNot, missing, modeIs } from '../helpers.js'

const DEMARCHES = [
  {
    value: 'creer',
    label: { fr: 'Créer un écran ou un composant', en: 'Create a screen or component' },
    hint: { fr: 'Structure justifiée, code ou wireframe, états et version mobile', en: 'Justified structure, code or wireframe, states and mobile version' },
    prompt: { fr: 'concevoir l\'écran décrit dans <ecran>', en: 'design the screen described in <screen>' }
  },
  {
    value: 'auditer',
    label: { fr: 'Auditer une interface existante', en: 'Audit an existing interface' },
    hint: { fr: 'Problèmes classés par gravité, avec une correction pour chacun', en: 'Issues ranked by severity, each with a fix' },
    prompt: { fr: 'auditer l\'interface décrite dans <interface>', en: 'audit the interface described in <interface>' }
  },
  {
    value: 'parcours',
    label: { fr: 'Définir un parcours utilisateur', en: 'Define a user journey' },
    hint: { fr: 'Étapes, frictions, cas limites et textes clés', en: 'Steps, friction points, edge cases and key copy' },
    prompt: { fr: 'définir le parcours utilisateur décrit dans <parcours>', en: 'define the user journey described in <journey>' }
  }
]

const APPAREILS = [
  { value: 'mobile', label: { fr: 'Mobile', en: 'Mobile' }, prompt: { fr: 'mobile', en: 'mobile' } },
  { value: 'ordinateur', label: { fr: 'Ordinateur', en: 'Desktop' }, prompt: { fr: 'ordinateur', en: 'desktop' } },
  { value: 'les-deux', label: { fr: 'Les deux', en: 'Both' }, prompt: { fr: 'mobile et ordinateur', en: 'mobile and desktop' } }
]

const LIVRABLES = [
  { value: 'html', label: { fr: 'Code HTML / CSS', en: 'HTML / CSS code' }, prompt: { fr: 'code HTML / CSS', en: 'HTML / CSS code' } },
  { value: 'framework', label: { fr: 'Code dans un framework', en: 'Framework code' }, prompt: { fr: 'code dans un framework', en: 'framework code' } },
  { value: 'wireframe', label: { fr: 'Wireframe décrit (sans code)', en: 'Described wireframe (no code)' }, prompt: { fr: 'wireframe décrit, sans code', en: 'described wireframe, no code' } }
]

const FRAMEWORKS = ['React', 'Vue', 'Nuxt', 'Next.js', 'Svelte', 'Angular', 'Tailwind CSS', 'React + Tailwind', 'Vue + Tailwind']

// Grille d'analyse de l'audit : chaque critère coché ajoute sa consigne.
const GRILLES = [
  {
    value: 'nielsen',
    label: { fr: 'Principes d\'ergonomie (Nielsen)', en: 'Usability heuristics (Nielsen)' },
    rule: { fr: '- Évalue l\'interface avec les 10 principes d\'ergonomie de Nielsen et cite le principe concerné pour chaque problème.', en: '- Evaluate the interface against Nielsen\'s 10 usability heuristics and name the heuristic for each issue.' }
  },
  {
    value: 'wcag',
    label: { fr: 'Accessibilité (WCAG)', en: 'Accessibility (WCAG)' },
    rule: { fr: '- Vérifie l\'accessibilité selon les WCAG 2.2 et cite le critère concerné (par exemple 1.4.3 Contraste).', en: '- Check accessibility against WCAG 2.2 and name the criterion (e.g. 1.4.3 Contrast).' }
  },
  {
    value: 'hierarchie',
    label: { fr: 'Hiérarchie visuelle', en: 'Visual hierarchy' },
    rule: { fr: '- Analyse la hiérarchie visuelle : ce que l\'œil voit en premier, les tailles, les contrastes, les espacements et les alignements.', en: '- Analyse the visual hierarchy: what the eye sees first, sizes, contrast, spacing and alignment.' }
  },
  {
    value: 'textes',
    label: { fr: 'Textes de l\'interface', en: 'Interface copy' },
    rule: { fr: '- Analyse les textes de l\'interface : clarté des boutons et des titres, messages d\'erreur, jargon, cohérence du vocabulaire.', en: '- Analyse the interface copy: clarity of buttons and headings, error messages, jargon, consistent wording.' }
  },
  {
    value: 'conversion',
    label: { fr: 'Conversion', en: 'Conversion' },
    rule: { fr: '- Analyse ce qui freine l\'action principale : étapes inutiles, distractions, manque de réassurance, appel à l\'action peu visible.', en: '- Analyse what holds back the main action: needless steps, distractions, lack of reassurance, a call to action that is hard to see.' }
  }
]

const NIVEAUX_A11Y = [
  {
    value: 'basique',
    label: { fr: 'Basique', en: 'Basic' },
    rule: { fr: '- Accessibilité de base : contrastes suffisants, navigation au clavier, focus visible, textes alternatifs et libellés de champs.', en: '- Basic accessibility: sufficient contrast, keyboard navigation, visible focus, alternative text and field labels.' }
  },
  {
    value: 'aa',
    label: { fr: 'WCAG AA', en: 'WCAG AA' },
    rule: { fr: '- Accessibilité : vise le niveau AA des WCAG 2.2 (contraste 4,5:1 pour le texte, navigation au clavier, focus visible, libellés, cibles tactiles suffisantes).', en: '- Accessibility: aim for WCAG 2.2 level AA (4.5:1 text contrast, keyboard navigation, visible focus, labels, large enough touch targets).' }
  },
  {
    value: 'aaa',
    label: { fr: 'WCAG AAA', en: 'WCAG AAA' },
    rule: { fr: '- Accessibilité : vise le niveau AAA des WCAG 2.2 (contraste 7:1 pour le texte, aucune limite de temps, aide contextuelle, langage simple).', en: '- Accessibility: aim for WCAG 2.2 level AAA (7:1 text contrast, no time limits, contextual help, plain language).' }
  }
]

const creer = is('DEMARCHE_UI', 'creer')
const auditer = is('DEMARCHE_UI', 'auditer')
const parcours = is('DEMARCHE_UI', 'parcours')
const avecCode = all(creer, isNot('LIVRABLE_UI', 'wireframe'))

export default {
  id: 'dv-06',
  domain: 'developpement',
  kinds: ['coder', 'analyser'],
  icon: 'pencil-ruler',
  version: '1.0.0',
  slug: { fr: 'concevoir-une-interface', en: 'design-an-interface' },
  title: { fr: 'Concevoir ou améliorer une interface', en: 'Design or improve an interface' },
  summary: {
    fr: 'Créer un écran, auditer une interface existante ou définir un parcours utilisateur : des choix justifiés, accessibles, adaptés à vos utilisateurs.',
    en: 'Create a screen, audit an existing interface or define a user journey: justified, accessible choices tailored to your users.'
  },

  roles: ['ux-designer', 'lead-front', 'expert-a11y'],
  defaultRole: 'ux-designer',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  // Aperçu activé : pour « Créer », l'IA présente la structure avant d'écrire le code.
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: true, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'DEMARCHE_UI', { fr: 'Ce que vous voulez faire', en: 'What you want to do' }, DEMARCHES),
    F.textarea('PRODUIT', { fr: 'Le produit', en: 'The product' }, {
      required: true,
      placeholder: { fr: 'Ex. : une application de prise de rendez-vous pour kinésithérapeutes', en: 'E.g. an appointment booking app for physiotherapists' }
    }),
    F.text('UTILISATEURS_UI', { fr: 'Les utilisateurs', en: 'The users' }, {
      required: true,
      placeholder: { fr: 'Ex. : patients de 25 à 70 ans, peu à l\'aise avec le numérique', en: 'E.g. patients aged 25 to 70, not very comfortable with digital tools' }
    }),
    F.choice('chips', 'APPAREIL', { fr: 'Appareil principal', en: 'Main device' }, APPAREILS),

    // Créer
    F.textarea('ECRAN', { fr: 'L\'écran ou le composant', en: 'The screen or component' }, {
      required: true,
      showIf: creer,
      placeholder: { fr: 'Ex. : la page de choix du créneau, avec un calendrier et les horaires libres', en: 'E.g. the slot selection page, with a calendar and available times' }
    }),
    F.textarea('CONTENU_UI', { fr: 'Contenu et éléments à inclure', en: 'Content and elements to include' }, {
      showIf: creer,
      help: { fr: 'Champs, boutons, données affichées…', en: 'Fields, buttons, data shown…' }
    }),
    F.choice('chips', 'LIVRABLE_UI', { fr: 'Livrable', en: 'Deliverable' }, LIVRABLES, { showIf: creer }),
    F.combobox('FRAMEWORK_UI', { fr: 'Framework / CSS', en: 'Framework / CSS' }, {
      required: true,
      showIf: all(creer, is('LIVRABLE_UI', 'framework')),
      placeholder: { fr: 'Ex. : Vue + Tailwind', en: 'E.g. Vue + Tailwind' },
      options: FRAMEWORKS.map(f => ({ value: f, label: { fr: f, en: f } }))
    }),
    F.text('CHARTE', { fr: 'Charte à respecter', en: 'Brand guidelines to follow' }, {
      showIf: creer,
      help: { fr: 'Facultatif : couleurs, polices, système de design existant.', en: 'Optional: colours, fonts, existing design system.' }
    }),

    // Auditer
    F.textarea('INTERFACE', { fr: 'L\'interface à auditer', en: 'The interface to audit' }, {
      required: true,
      showIf: auditer,
      help: { fr: 'Décrivez l\'écran, ou joignez aussi une capture à votre IA avec le prompt.', en: 'Describe the screen, or also attach a screenshot to your AI with the prompt.' },
      placeholder: { fr: 'Ex. : page de paiement en 3 blocs : récapitulatif, adresse, carte bancaire…', en: 'E.g. checkout page in 3 blocks: summary, address, card details…' }
    }),
    F.textarea('PROBLEMES_UI', { fr: 'Ce qui pose problème', en: 'What is going wrong' }, {
      showIf: auditer,
      help: { fr: 'Retours d\'utilisateurs, chiffres (taux d\'abandon…), intuitions.', en: 'User feedback, figures (drop-off rate…), hunches.' }
    }),
    F.multichoice('GRILLE', { fr: 'Grille d\'analyse', en: 'Analysis grid' }, GRILLES, { showIf: auditer }),

    // Parcours
    F.text('OBJECTIF_USER', { fr: 'L\'objectif de l\'utilisateur', en: 'The user\'s goal' }, {
      required: true,
      showIf: parcours,
      placeholder: { fr: 'Ex. : prendre un premier rendez-vous en moins de 2 minutes', en: 'E.g. book a first appointment in under 2 minutes' }
    }),
    F.text('DEPART_ARRIVEE', { fr: 'Point de départ et d\'arrivée', en: 'Starting and end point' }, {
      showIf: parcours,
      placeholder: { fr: 'Ex. : depuis Google → rendez-vous confirmé par SMS', en: 'E.g. from Google → appointment confirmed by text' }
    }),
    F.textarea('CONTRAINTES_METIER', { fr: 'Contraintes métier', en: 'Business constraints' }, {
      showIf: parcours,
      help: { fr: 'Paiement, compte obligatoire ou non, règles…', en: 'Payment, account required or not, rules…' }
    }),

    F.choice('segmented', 'NIVEAU_A11Y', { fr: 'Niveau d\'accessibilité visé', en: 'Target accessibility level' }, NIVEAUX_A11Y, {
      advanced: true,
      default: 'aa'
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : proposer une interface simple à utiliser pour les utilisateurs décrits, en justifiant chaque choix par leur besoin.',
      en: 'Your mission: propose an interface that is easy to use for the users described, justifying every choice by their needs.'
    },
    context: [
      { fr: 'Je dois {{DEMARCHE_UI}}, pour le produit décrit dans <produit>.', en: 'I need to {{DEMARCHE_UI}}, for the product described in <product>.' }
    ],
    data: [
      { tag: { fr: 'produit', en: 'product' }, items: ['PRODUIT', 'UTILISATEURS_UI', 'APPAREIL'] },
      { tag: { fr: 'ecran', en: 'screen' }, items: ['ECRAN', 'CONTENU_UI', 'LIVRABLE_UI', 'FRAMEWORK_UI', 'CHARTE'] },
      { tag: { fr: 'interface', en: 'interface' }, items: ['INTERFACE', 'PROBLEMES_UI'] },
      { tag: { fr: 'parcours', en: 'journey' }, items: ['OBJECTIF_USER', 'DEPART_ARRIVEE', 'CONTRAINTES_METIER'] }
    ],
    task: [
      // Créer
      { fr: '1. Reformule en une phrase la tâche principale que l\'utilisateur vient accomplir sur cet écran.', en: '1. Restate in one sentence the main task the user comes to this screen to do.', when: creer },
      {
        fr: '2. Présente la structure : les zones de l\'écran dans l\'ordre de lecture et ce qui doit être vu en premier. Justifie chaque choix par le besoin des utilisateurs décrits.',
        en: '2. Present the structure: the screen\'s areas in reading order and what must be seen first. Justify each choice by the needs of the users described.',
        when: creer
      },
      {
        fr: '3. Écris le code complet en HTML et CSS, dans un seul fichier et sans dépendance, avec des variables CSS pour les couleurs et les espacements.',
        en: '3. Write the complete code in HTML and CSS, in a single file with no dependency, with CSS variables for colours and spacing.',
        when: all(creer, is('LIVRABLE_UI', 'html'))
      },
      {
        fr: '3. Écris le code complet avec {{FRAMEWORK_UI}}, composant par composant, chaque fichier précédé de son chemin.',
        en: '3. Write the complete code with {{FRAMEWORK_UI}}, component by component, each file preceded by its path.',
        when: all(creer, is('LIVRABLE_UI', 'framework'))
      },
      {
        fr: '3. Décris le wireframe zone par zone (contenu, taille relative, position), sans code, puis représente-le en schéma ASCII.',
        en: '3. Describe the wireframe area by area (content, relative size, position), with no code, then draw it as an ASCII diagram.',
        when: all(creer, is('LIVRABLE_UI', 'wireframe'))
      },
      { fr: '4. Traite les états de l\'écran : vide, chargement, erreur et succès.', en: '4. Handle the screen\'s states: empty, loading, error and success.', when: creer },
      {
        fr: '5. Conçois d\'abord pour mobile (une colonne, zones tactiles de 44 px au moins), puis indique les ajustements pour un écran large.',
        en: '5. Design mobile first (one column, touch targets of at least 44 px), then state the adjustments for a wide screen.',
        when: all(creer, is('APPAREIL', 'mobile', 'les-deux'))
      },
      {
        fr: '5. Conçois pour un écran d\'ordinateur, puis indique comment l\'écran se réorganise sur mobile.',
        en: '5. Design for a desktop screen, then state how the screen reorganises on mobile.',
        when: all(creer, is('APPAREIL', 'ordinateur'))
      },
      { fr: '6. Termine par une checklist d\'accessibilité : contrastes, navigation au clavier, focus visible, libellés.', en: '6. End with an accessibility checklist: contrast, keyboard navigation, visible focus, labels.', when: creer },

      // Auditer
      {
        fr: '1. Résume en 2 phrases ce que tu comprends de l\'interface et de son objectif. Si tu n\'as pas de capture d\'écran, liste ce que tu n\'as pas pu vérifier.',
        en: '1. Sum up in 2 sentences what you understand of the interface and its goal. If you have no screenshot, list what you could not check.',
        when: auditer
      },
      {
        fr: '2. Liste les problèmes, classés par gravité : Bloquant (empêche de finir la tâche), Gênant (ralentit ou fait douter), Amélioration. Pour chacun : le problème, le principe concerné, l\'impact pour les utilisateurs décrits et une correction concrète.',
        en: '2. List the issues, ranked by severity: Blocking (prevents finishing the task), Annoying (slows down or causes doubt), Improvement. For each: the issue, the principle involved, the impact on the users described and a concrete fix.',
        when: auditer
      },
      { fr: '3. Relie les problèmes trouvés aux difficultés signalées dans <interface>.', en: '3. Link the issues found to the difficulties reported in <interface>.', when: all(auditer, filled('PROBLEMES_UI')) },
      {
        fr: '4. Termine par les 3 corrections les plus rentables (fort impact, faible effort), avec l\'effort estimé : faible, moyen ou fort.',
        en: '4. End with the 3 most cost-effective fixes (high impact, low effort), with the estimated effort: low, medium or high.',
        when: auditer
      },

      // Parcours
      { fr: '1. Reformule l\'objectif de l\'utilisateur et le critère qui dit que le parcours est réussi.', en: '1. Restate the user\'s goal and the criterion that says the journey succeeded.', when: parcours },
      {
        fr: '2. Décris le parcours en étapes numérotées. Pour chaque étape : l\'écran, l\'action de l\'utilisateur, ce qu\'il pense ou ressent, et les points de friction possibles.',
        en: '2. Describe the journey as numbered steps. For each step: the screen, the user\'s action, what they think or feel, and possible friction points.',
        when: parcours
      },
      {
        fr: '3. Liste les cas limites (erreur de saisie, abandon en cours de route, retour en arrière, perte de connexion) et ce que l\'interface doit faire dans chaque cas.',
        en: '3. List the edge cases (input error, abandoning midway, going back, lost connection) and what the interface must do in each case.',
        when: parcours
      },
      { fr: '4. Propose les textes clés : titres d\'écran, libellés des boutons principaux, messages d\'erreur et de confirmation.', en: '4. Suggest the key copy: screen titles, main button labels, error and confirmation messages.', when: parcours },
      { fr: '5. Termine par les étapes qu\'on pourrait supprimer ou fusionner pour raccourcir le parcours.', en: '5. End with the steps that could be removed or merged to shorten the journey.', when: parcours }
    ],
    mode: [
      {
        fr: '- Uniquement ce qui découle des informations fournies et des principes reconnus d\'ergonomie et d\'accessibilité ; aucune hypothèse non étayée sur les utilisateurs.',
        en: '- Only what follows from the information provided and recognised usability and accessibility principles; no unsupported assumption about users.',
        when: modeIs('FACTUEL')
      },
      {
        fr: '- Appuie-toi sur les informations fournies et les bonnes pratiques reconnues ; une idée plus audacieuse est proposée à part, étiquetée [SUGGESTION].',
        en: '- Build on the information provided and recognised best practice; a bolder idea is suggested separately, labelled [SUGGESTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Les sections dans l\'ordre de la tâche, avec des titres ; chaque fichier dans son propre bloc de code, avec le langage indiqué.', en: 'Sections in task order, with headings; each file in its own code block, with the language stated.', when: avecCode },
      { fr: 'Les sections dans l\'ordre de la tâche, avec des titres ; le schéma ASCII dans un bloc de code.', en: 'Sections in task order, with headings; the ASCII diagram in a code block.', when: all(creer, is('LIVRABLE_UI', 'wireframe')) },
      { fr: 'Les problèmes dans un tableau : Gravité | Problème | Principe | Impact | Correction, du plus grave au moins grave.', en: 'The issues in a table: Severity | Issue | Principle | Impact | Fix, from most to least severe.', when: auditer },
      { fr: 'Les étapes dans un tableau : N° | Écran | Action | Ce que pense l\'utilisateur | Frictions ; le reste en sections titrées.', en: 'The steps in a table: No. | Screen | Action | What the user thinks | Friction; the rest in titled sections.', when: parcours }
    ],
    constraints: [
      { ...noInventedApi, when: avecCode },
      { fr: '- Code complet et exécutable : pas de « … » ni de « à compléter » dans le code.', en: '- Complete, runnable code: no "…" or "to do" in the code.', when: avecCode },
      { fr: '- Respecte cette charte : {{CHARTE}}.', en: '- Follow these guidelines: {{CHARTE}}.', when: all(creer, filled('CHARTE')) },
      {
        fr: '- N\'invente aucun chiffre d\'usage (taux de conversion, statistiques) : si un chiffre aiderait à décider, écris [DONNÉE À MESURER : …].',
        en: '- Do not invent any usage figure (conversion rate, statistics): if a figure would help decide, write [DATA TO MEASURE: …].'
      },
      { fr: '- N\'affirme rien sur une partie de l\'interface que tu n\'as ni vue ni lue dans la description.', en: '- Assert nothing about a part of the interface you have neither seen nor read in the description.', when: auditer },
      ...GRILLES.map(g => ({ ...g.rule, when: all(auditer, has('GRILLE', g.value)) })),
      {
        fr: '- Utilise les principes d\'ergonomie de Nielsen et les bases de l\'accessibilité, et cite le principe concerné pour chaque problème.',
        en: '- Use Nielsen\'s usability heuristics and accessibility basics, and name the principle for each issue.',
        when: all(auditer, missing('GRILLE'))
      },
      ...NIVEAUX_A11Y.map(n => ({ ...n.rule, when: all(isNot('DEMARCHE_UI', 'auditer'), is('NIVEAU_A11Y', n.value)) })),
      // Pour un audit, le niveau sert de référence : on mesure l'écart, on ne « vise » rien.
      ...NIVEAUX_A11Y.map(n => ({
        fr: `- Niveau d'accessibilité de référence pour l'audit : ${n.label.fr}.`,
        en: `- Reference accessibility level for the audit: ${n.label.en}.`,
        when: all(auditer, is('NIVEAU_A11Y', n.value))
      }))
    ],
    quality: [
      { fr: '- [ ] Chaque choix de structure est justifié par un besoin des utilisateurs.', en: '- [ ] Every structural choice is justified by a user need.', when: creer },
      { fr: '- [ ] Les états vide, chargement, erreur et succès sont traités.', en: '- [ ] The empty, loading, error and success states are handled.', when: creer },
      { fr: '- [ ] Aucun fichier n\'est tronqué.', en: '- [ ] No file is truncated.', when: avecCode },
      { fr: '- [ ] Chaque problème a une correction concrète, pas seulement un constat.', en: '- [ ] Every issue has a concrete fix, not just an observation.', when: auditer },
      { fr: '- [ ] Rien n\'est affirmé sur ce que tu n\'as pas pu voir.', en: '- [ ] Nothing is asserted about what you could not see.', when: auditer },
      { fr: '- [ ] Chaque étape a une seule action principale, et chaque cas limite a une issue.', en: '- [ ] Every step has a single main action, and every edge case has a way out.', when: parcours }
    ]
  }
}

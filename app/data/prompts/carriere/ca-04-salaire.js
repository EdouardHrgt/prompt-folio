/**
 * CA-04 — Négocier son salaire : nouveau poste, augmentation ou promotion.
 * Le minimum acceptable reste confidentiel : il sert de limite à l'IA, jamais d'argument.
 */
import { F } from '../fields.js'
import { CAREER, noInvention, nonDiscrimination } from './fields.js'
import { filled, is, isNot, modeIs } from '../helpers.js'

const SITUATIONS = [
  {
    value: 'nouveau',
    label: { fr: 'Nouveau poste', en: 'New job' },
    hint: { fr: 'Une offre est sur la table, ou va l\'être', en: 'An offer is on the table, or soon will be' },
    prompt: { fr: 'négocier mon salaire pour un nouveau poste', en: 'negotiate my salary for a new job' }
  },
  {
    value: 'augmentation',
    label: { fr: 'Augmentation', en: 'Pay rise' },
    hint: { fr: 'Dans votre poste actuel', en: 'In your current role' },
    prompt: { fr: 'demander une augmentation dans mon poste actuel', en: 'ask for a pay rise in my current role' }
  },
  {
    value: 'promotion',
    label: { fr: 'Promotion', en: 'Promotion' },
    hint: { fr: 'Nouvelles responsabilités, nouveau salaire', en: 'New responsibilities, new salary' },
    prompt: { fr: 'négocier une promotion et le salaire qui va avec', en: 'negotiate a promotion and the salary that comes with it' }
  }
]

const AVANTAGES = [
  ['teletravail', 'Télétravail', 'Remote work'],
  ['variable', 'Part variable', 'Bonus'],
  ['formation', 'Formation', 'Training'],
  ['conges', 'Congés', 'Time off'],
  ['titre', 'Intitulé du poste', 'Job title'],
  ['revision', 'Date de révision du salaire', 'Salary review date'],
  ['equipement', 'Équipement', 'Equipment'],
  ['mutuelle', 'Mutuelle / prévoyance', 'Health cover']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const nouveau = is('SITUATION_SAL', 'nouveau')
const interne = isNot('SITUATION_SAL', 'nouveau')
const euros = { group: 'remuneration' }

export default {
  id: 'ca-04',
  domain: 'carriere',
  kinds: ['convaincre'],
  icon: 'hand-coins',
  version: '1.0.0',
  slug: { fr: 'negocier-son-salaire', en: 'negotiate-your-salary' },
  title: { fr: 'Négocier son salaire', en: 'Negotiate your salary' },
  summary: {
    fr: 'Nouveau poste, augmentation ou promotion : stratégie, arguments classés, réponses aux objections et plan B hors salaire.',
    en: 'New job, pay rise or promotion: strategy, ranked arguments, answers to objections and a non-salary plan B.'
  },

  roles: ['coach-carriere', 'responsable-rh'],
  defaultRole: 'coach-carriere',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('cards', 'SITUATION_SAL', { fr: 'Votre situation', en: 'Your situation' }, SITUATIONS),
    CAREER.poste({ label: v => (v.SITUATION_SAL === 'augmentation' ? { fr: 'Votre poste', en: 'Your role' } : { fr: 'Poste visé', en: 'Target role' }) }),
    CAREER.secteur(),
    CAREER.niveau(),
    F.text('LIEU_SAL', { fr: 'Ville ou région', en: 'Town or region' }, {
      placeholder: { fr: 'Ex. : Lyon, ou télétravail complet', en: 'E.g. Lyon, or fully remote' }
    }),
    F.number('SALAIRE_ACTUEL', { fr: 'Salaire actuel (brut annuel, €)', en: 'Current salary (gross per year, €)' }, {
      min: 0,
      promptLabel: { fr: 'Mon salaire actuel (brut annuel, €)', en: 'My current salary (gross per year, €)' },
      ...euros
    }),
    F.number('SALAIRE_PROPOSE', { fr: 'Salaire proposé (brut annuel, €)', en: 'Salary offered (gross per year, €)' }, {
      min: 0,
      showIf: nouveau,
      help: { fr: 'Laissez vide si aucun chiffre n\'a encore été annoncé.', en: 'Leave empty if no figure has been given yet.' },
      ...euros
    }),
    F.number('OBJECTIF_SAL', { fr: 'Votre objectif (brut annuel, €)', en: 'Your target (gross per year, €)' }, {
      required: true,
      min: 0,
      promptLabel: { fr: 'Mon objectif (brut annuel, €)', en: 'My target (gross per year, €)' },
      ...euros
    }),
    F.number('MINIMUM_SAL', { fr: 'Votre minimum acceptable (brut annuel, €)', en: 'Your minimum acceptable (gross per year, €)' }, {
      min: 0,
      promptLabel: { fr: 'Mon minimum acceptable, confidentiel (brut annuel, €)', en: 'My minimum acceptable, confidential (gross per year, €)' },
      help: { fr: 'Il reste confidentiel : l\'IA s\'en sert comme limite, jamais comme argument.', en: 'It stays confidential: the AI uses it as a limit, never as an argument.' },
      ...euros
    }),
    F.repeater('ARGUMENTS_SAL', { fr: 'Vos arguments', en: 'Your arguments' }, [
      F.textarea('texte', { fr: 'Argument', en: 'Argument' }, {
        required: true,
        placeholder: { fr: 'Ex. : j\'ai repris l\'équipe de 4 personnes en mars, sans changement de salaire', en: 'E.g. I took over the 4-person team in March, with no change in pay' }
      })
    ], {
      max: 8,
      initialItems: 1,
      itemLabel: { fr: 'Argument', en: 'Argument' },
      help: { fr: 'Réalisations, nouvelles responsabilités, offre concurrente, rareté de vos compétences…', en: 'Achievements, new responsibilities, a competing offer, rare skills…' },
      addLabel: { fr: 'Ajouter un argument', en: 'Add an argument' }
    }),
    F.multichoice('AVANTAGES', { fr: 'Avantages négociables', en: 'Negotiable benefits' }, AVANTAGES, {
      help: { fr: 'Ce qui pourrait compenser si le salaire bloque.', en: 'What could make up for it if salary is blocked.' }
    }),
    F.textarea('CONTEXTE_SAL', { fr: 'Contexte de l\'entreprise', en: 'Company context' }, {
      help: { fr: 'Résultats, gel des salaires, date de l\'entretien annuel, ce que vous savez du budget…', en: 'Results, pay freeze, date of the annual review, what you know of the budget…' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : préparer une négociation salariale ferme et respectueuse, qui obtient le meilleur accord possible sans abîmer la relation.',
      en: 'Your mission: prepare a firm, respectful salary negotiation that gets the best possible deal without damaging the relationship.'
    },
    context: [
      { fr: 'Je veux {{SITUATION_SAL}}. Poste concerné : {{POSTE_VISE}}.', en: 'I want to {{SITUATION_SAL}}. Role concerned: {{POSTE_VISE}}.' }
    ],
    data: [
      { tag: { fr: 'poste', en: 'role' }, items: ['SECTEUR_CA', 'NIVEAU_CA', 'LIEU_SAL'] },
      { tag: { fr: 'remuneration', en: 'pay' }, items: ['SALAIRE_ACTUEL', 'SALAIRE_PROPOSE', 'OBJECTIF_SAL', 'MINIMUM_SAL'] },
      {
        tag: { fr: 'arguments', en: 'arguments' },
        items: [{
          key: 'ARGUMENTS_SAL',
          render: items => items.map(i => i.texte?.trim()).filter(Boolean).map(t => `- ${t}`).join('\n')
        }]
      },
      { tag: { fr: 'marge_de_manoeuvre', en: 'room_to_manoeuvre' }, items: ['AVANTAGES', 'CONTEXTE_SAL'] }
    ],
    task: [
      {
        fr: '1. Évalue ma position : la solidité de mes arguments, l\'écart entre mon objectif et le point de départ, et ce qui joue pour ou contre moi dans le contexte.',
        en: '1. Assess my position: how strong my arguments are, the gap between my target and the starting point, and what works for or against me in the context.'
      },
      {
        fr: '2. Fixe la stratégie : qui annonce un chiffre en premier, quelle fourchette donner, quand en parler dans le processus.',
        en: '2. Set the strategy: who names a figure first, what range to give, when to raise it in the process.',
        when: nouveau
      },
      {
        fr: '2. Fixe la stratégie : le bon moment pour demander, à qui, et comment préparer l\'entretien (dossier de réalisations, chiffre précis).',
        en: '2. Set the strategy: the right time to ask, whom to ask, and how to prepare the meeting (record of achievements, precise figure).',
        when: interne
      },
      { fr: '3. Classe mes arguments du plus fort au plus faible, reformulés en impact pour l\'entreprise.', en: '3. Rank my arguments from strongest to weakest, rephrased as impact for the company.' },
      { fr: '4. Rédige 2 phrases d\'ouverture pour aborder le sujet.', en: '4. Write 2 opening lines to raise the subject.' },
      {
        fr: '5. Prépare une réponse à chaque objection probable : « pas de budget », « la grille est fixe », « c\'est déjà au-dessus du marché », « on verra l\'an prochain ».',
        en: '5. Prepare an answer to each likely objection: "no budget", "the salary band is fixed", "it\'s already above market", "we\'ll see next year".'
      },
      { fr: '6. Plan B : ce que je peux obtenir en dehors du salaire, dans l\'ordre de mes priorités.', en: '6. Plan B: what I can obtain besides salary, in order of my priorities.' },
      { fr: '7. Rédige le mail de confirmation à envoyer après un accord oral.', en: '7. Write the confirmation email to send after a verbal agreement.' }
    ],
    mode: [
      { fr: '- Uniquement les informations fournies.', en: '- Only the information provided.', when: modeIs('FACTUEL') },
      {
        fr: '- Appuie-toi sur les informations fournies ; ce que tu supposes du budget ou de l\'interlocuteur est étiqueté [HYPOTHÈSE].',
        en: '- Build on the information provided; anything you assume about the budget or the other person is labelled [ASSUMPTION].',
        when: modeIs('MIXTE')
      }
    ],
    format: [
      { fr: 'Commence par une synthèse en 3 lignes : objectif, point de départ, stratégie. Puis une section par étape, avec des phrases prêtes à dire.', en: 'Start with a 3-line summary: target, starting point, strategy. Then one section per step, with lines ready to say.' }
    ],
    constraints: [
      noInvention,
      nonDiscrimination,
      {
        fr: '- N\'invente aucun chiffre de marché (salaire moyen, grille) : indique où le vérifier, par exemple [À VÉRIFIER : baromètre des salaires Apec du secteur].',
        en: '- Do not invent any market figure (average salary, band): say where to check it, e.g. [TO CHECK: industry salary survey].'
      },
      {
        fr: '- Ne me fais jamais proposer ni accepter moins que mon minimum, et ne le révèle pas dans les phrases à dire.',
        en: '- Never have me propose or accept less than my minimum, and never reveal it in the lines to say.',
        when: filled('MINIMUM_SAL')
      },
      { fr: '- Ton ferme et respectueux : pas d\'ultimatum, pas de bluff sur une offre concurrente qui n\'existe pas.', en: '- Firm, respectful tone: no ultimatum, no bluffing about a competing offer that does not exist.' },
      {
        fr: '- Tu ne donnes pas de conseil juridique sur le contrat de travail : pour une clause précise, renvoie vers un juriste ou un représentant du personnel.',
        en: '- You do not give legal advice on the employment contract: for a specific clause, refer me to a lawyer or staff representative.'
      }
    ],
    quality: [
      { fr: '- [ ] Aucun chiffre de marché n\'est inventé.', en: '- [ ] No market figure is invented.' },
      { fr: '- [ ] Aucune phrase ne descend sous mon minimum ni ne le révèle.', en: '- [ ] No line goes below my minimum or reveals it.', when: filled('MINIMUM_SAL') },
      { fr: '- [ ] Chaque objection a une réponse prête à dire.', en: '- [ ] Every objection has an answer ready to say.' }
    ]
  }
}

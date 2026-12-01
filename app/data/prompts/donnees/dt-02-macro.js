/**
 * DT-02 — Automatiser avec une macro ou un script (VBA, Apps Script, Office Scripts, Python).
 */
import { F } from '../fields.js'
import { DATA, sheetData } from './fields.js'
import { is, modeIs } from '../helpers.js'

const LANGAGES = [
  { value: 'vba', label: { fr: 'VBA (Excel)', en: 'VBA (Excel)' }, prompt: { fr: 'une macro VBA pour Excel', en: 'a VBA macro for Excel' } },
  { value: 'apps-script', label: { fr: 'Apps Script (Google Sheets)', en: 'Apps Script (Google Sheets)' }, prompt: { fr: 'un script Google Apps Script', en: 'a Google Apps Script' } },
  { value: 'office-scripts', label: { fr: 'Office Scripts (Excel en ligne)', en: 'Office Scripts (Excel online)' }, prompt: { fr: 'un Office Script (TypeScript) pour Excel en ligne', en: 'an Office Script (TypeScript) for Excel online' } },
  { value: 'python', label: { fr: 'Python', en: 'Python' }, prompt: { fr: 'un script Python (openpyxl ou pandas)', en: 'a Python script (openpyxl or pandas)' } }
]

const DECLENCHEMENTS = [
  { value: 'bouton', label: { fr: 'Bouton', en: 'Button' }, prompt: { fr: 'au clic sur un bouton', en: 'when a button is clicked' } },
  { value: 'ouverture', label: { fr: 'À l\'ouverture', en: 'On open' }, prompt: { fr: 'à l\'ouverture du fichier', en: 'when the file opens' } },
  { value: 'modification', label: { fr: 'Quand une cellule change', en: 'When a cell changes' }, prompt: { fr: 'quand une cellule est modifiée', en: 'when a cell is edited' } },
  { value: 'planifie', label: { fr: 'Tous les jours (planifié)', en: 'Daily (scheduled)' }, prompt: { fr: 'automatiquement chaque jour', en: 'automatically every day' } }
]

const NIVEAUX = [
  { value: 'debutant', label: { fr: 'Je ne code pas', en: 'I don\'t code' }, prompt: { fr: 'je ne code pas', en: 'I don\'t code' } },
  { value: 'intermediaire', label: { fr: 'Je bricole', en: 'I tinker' }, prompt: { fr: 'je bricole un peu', en: 'I tinker a bit' } },
  { value: 'avance', label: { fr: 'À l\'aise', en: 'Comfortable' }, prompt: { fr: 'à l\'aise avec le code', en: 'comfortable with code' } }
]

export default {
  id: 'dt-02',
  domain: 'donnees',
  kinds: ['coder'],
  icon: 'zap',
  version: '1.0.0',
  slug: { fr: 'automatiser-avec-une-macro', en: 'automate-with-a-macro' },
  title: { fr: 'Automatiser avec une macro ou un script', en: 'Automate with a macro or script' },
  summary: {
    fr: 'VBA, Apps Script, Office Scripts ou Python : le code complet et commenté, l\'installation pas à pas et les précautions pour vos données.',
    en: 'VBA, Apps Script, Office Scripts or Python: complete commented code, step-by-step setup and safeguards for your data.'
  },

  roles: ['expert-tableur', 'developpeur-bdd'],
  defaultRole: 'expert-tableur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    F.choice('chips', 'LANGAGE_MACRO', { fr: 'Langage', en: 'Language' }, LANGAGES),
    F.textarea('AUTOMATISATION', { fr: 'Ce que vous voulez automatiser', en: 'What you want to automate' }, {
      required: true,
      help: { fr: 'Étape par étape si possible, comme vous le feriez à la main.', en: 'Step by step if possible, as you would do it by hand.' },
      placeholder: { fr: 'Ex. : chaque lundi, copier les lignes « payé » de l\'onglet Ventes vers Archives, puis les effacer de Ventes', en: 'E.g. every Monday, copy the "paid" rows from the Sales tab to Archive, then clear them from Sales' }
    }),
    F.choice('chips', 'DECLENCHEMENT', { fr: 'Déclenchement', en: 'Trigger' }, DECLENCHEMENTS),
    F.choice('segmented', 'NIVEAU_CODE', { fr: 'Votre niveau', en: 'Your level' }, NIVEAUX),
    DATA.structure(),
    DATA.extrait()
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : écrire une automatisation fiable, qui ne met jamais mes données en danger, et que je peux installer seul.',
      en: 'Your mission: write a reliable automation that never puts my data at risk, and that I can set up on my own.'
    },
    context: [
      {
        fr: 'Je veux {{LANGAGE_MACRO}}, déclenché {{DECLENCHEMENT}}. Niveau en programmation : {{NIVEAU_CODE}}.',
        en: 'I want {{LANGAGE_MACRO}}, triggered {{DECLENCHEMENT}}. Programming level: {{NIVEAU_CODE}}.'
      }
    ],
    data: [
      { tag: { fr: 'automatisation', en: 'automation' }, items: [{ key: 'AUTOMATISATION', render: text => text.trim() }] },
      sheetData[1]
    ],
    task: [
      { fr: '1. Reformule les étapes de l\'automatisation en liste numérotée, pour que je confirme ta compréhension.', en: '1. Restate the automation steps as a numbered list, so I can confirm your understanding.' },
      { fr: '2. Écris le code complet, commenté ligne par ligne pour les passages importants.', en: '2. Write the complete code, with line comments on the important parts.' },
      { fr: '3. Explique l\'installation pas à pas : où coller le code, comment l\'autoriser, comment le déclencher.', en: '3. Explain setup step by step: where to paste the code, how to authorise it, how to trigger it.' },
      { fr: '4. Explique comment le tester sur une copie du fichier.', en: '4. Explain how to test it on a copy of the file.' },
      { fr: '5. Liste les 3 erreurs les plus probables et leur solution.', en: '5. List the 3 most likely errors and how to fix them.' }
    ],
    mode: [
      { fr: '- Uniquement les étapes et la structure décrites.', en: '- Only the steps and structure described.', when: modeIs('FACTUEL') },
      { fr: '- Si une étape est floue, choisis l\'interprétation la plus prudente et étiquette-la [HYPOTHÈSE].', en: '- If a step is unclear, choose the most cautious interpretation and label it [ASSUMPTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Le code dans un bloc avec le langage indiqué ; le reste en sections titrées et listes courtes.', en: 'The code in a block with the language stated; the rest in titled sections and short lists.' }
    ],
    constraints: [
      {
        fr: '- Aucune suppression ni écrasement de données sans demande de confirmation dans le code ; conseille une sauvegarde avant le premier lancement.',
        en: '- No deleting or overwriting data without a confirmation prompt in the code; recommend a backup before the first run.'
      },
      { fr: '- N\'invente aucune méthode ni propriété de l\'API ; en cas de doute, écris [À VÉRIFIER : …].', en: '- Do not invent any API method or property; if unsure, write [TO CHECK: …].' },
      { fr: '- Code complet : pas de « … » ni de « à compléter ».', en: '- Complete code: no "…" or "to do".' },
      { fr: '- Débutant : explique chaque manipulation, menu par menu, sans jargon.', en: '- Beginner: explain each step, menu by menu, without jargon.', when: is('NIVEAU_CODE', 'debutant') },
      { fr: '- VBA : le fichier doit être enregistré au format .xlsm ; précise-le.', en: '- VBA: the file must be saved as .xlsm; say so.', when: is('LANGAGE_MACRO', 'vba') },
      { fr: '- Les noms d\'onglets et de colonnes du code correspondent à ma structure ; regroupe-les en constantes en tête de code.', en: '- Tab and column names in the code match my structure; group them as constants at the top of the code.' }
    ],
    quality: [
      { fr: '- [ ] Aucune action destructrice sans confirmation.', en: '- [ ] No destructive action without confirmation.' },
      { fr: '- [ ] Le code est complet et s\'exécute sans modification autre que les constantes.', en: '- [ ] The code is complete and runs with no change other than the constants.' }
    ]
  }
}

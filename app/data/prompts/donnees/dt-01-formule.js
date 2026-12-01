/**
 * DT-01 — Écrire (ou corriger) une formule de tableur.
 */
import { F } from '../fields.js'
import { DATA, existingFunctionsRule, noFakeData, oldExcelRule, sheetData, toolLanguageRule } from './fields.js'
import { filled, modeIs } from '../helpers.js'

export default {
  id: 'dt-01',
  domain: 'donnees',
  kinds: ['coder'],
  icon: 'sigma',
  version: '1.0.0',
  slug: { fr: 'ecrire-une-formule', en: 'write-a-formula' },
  title: { fr: 'Écrire une formule', en: 'Write a formula' },
  summary: {
    fr: 'Excel, Google Sheets ou LibreOffice : la formule prête à coller dans la langue de votre outil, expliquée, avec les cas limites.',
    en: 'Excel, Google Sheets or LibreOffice: the formula ready to paste in your tool\'s language, explained, with edge cases.'
  },

  roles: ['expert-tableur', 'analyste-donnees'],
  defaultRole: 'expert-tableur',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TEXTE'],
  defaults: { MODE: 'FACTUEL', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: false, longueur: false, tons: null },

  fields: [
    DATA.outil(),
    DATA.version(),
    DATA.langue(),
    F.textarea('BESOIN_FORMULE', { fr: 'Ce que la formule doit faire', en: 'What the formula must do' }, {
      required: true,
      placeholder: { fr: 'Ex. : le total des ventes de mars pour la région Nord, si le statut est « payé »', en: 'E.g. total March sales for the North region, if the status is "paid"' }
    }),
    F.text('CIBLE_FORMULE', { fr: 'Où va le résultat', en: 'Where the result goes' }, {
      placeholder: { fr: 'Ex. : cellule F2, recopiée vers le bas', en: 'E.g. cell F2, filled down' }
    }),
    DATA.structure(),
    DATA.extrait(),
    F.code('FORMULE_ACTUELLE', { fr: 'Formule actuelle qui ne marche pas', en: 'Current formula that does not work' }, {
      help: { fr: 'Facultatif. Indiquez aussi le message d\'erreur (#N/A, #VALEUR!…) dans le champ suivant.', en: 'Optional. Also give the error message (#N/A, #VALUE!…) in the next field.' }
    }),
    F.text('ERREUR_FORMULE', { fr: 'Message d\'erreur', en: 'Error message' }, {
      showIf: filled('FORMULE_ACTUELLE'),
      placeholder: { fr: 'Ex. : #N/A', en: 'E.g. #N/A' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : me donner une formule qui fonctionne du premier coup dans mon outil, et que je comprends assez pour l\'adapter.',
      en: 'Your mission: give me a formula that works first time in my tool, and that I understand well enough to adapt.'
    },
    context: [
      { fr: 'J\'ai besoin d\'une formule pour : {{BESOIN_FORMULE}}', en: 'I need a formula to: {{BESOIN_FORMULE}}' }
    ],
    data: [
      ...sheetData,
      { tag: { fr: 'formule_actuelle', en: 'current_formula' }, items: ['CIBLE_FORMULE', 'FORMULE_ACTUELLE', 'ERREUR_FORMULE'] }
    ],
    task: [
      { fr: '1. Explique en une phrase pourquoi ma formule actuelle ne marche pas.', en: '1. Explain in one sentence why my current formula does not work.', when: filled('FORMULE_ACTUELLE') },
      { fr: '2. Donne la formule complète, prête à coller.', en: '2. Give the complete formula, ready to paste.' },
      { fr: '3. Explique-la morceau par morceau, en langage simple.', en: '3. Explain it piece by piece, in plain language.' },
      { fr: '4. Traite les cas limites : cellules vides, erreurs, doublons, texte à la place d\'un nombre.', en: '4. Handle edge cases: empty cells, errors, duplicates, text instead of a number.' },
      { fr: '5. Montre le résultat attendu sur 2 lignes d\'exemple, pour que je vérifie.', en: '5. Show the expected result on 2 example rows, so I can check.' },
      { fr: '6. Si une fonction plus simple existe dans une autre version, propose la variante en une ligne.', en: '6. If a simpler function exists in another version, suggest the variant in one line.' }
    ],
    mode: [
      { fr: '- Uniquement la structure et les données fournies.', en: '- Only the structure and data provided.', when: modeIs('FACTUEL') },
      { fr: '- Si la structure est incomplète, choisis une hypothèse raisonnable et étiquette-la [HYPOTHÈSE].', en: '- If the structure is incomplete, make a reasonable assumption and label it [ASSUMPTION].', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'La formule dans un bloc de code, en tête ; puis l\'explication en liste courte.', en: 'The formula in a code block, first; then the explanation as a short list.' }
    ],
    constraints: [
      toolLanguageRule,
      existingFunctionsRule,
      oldExcelRule,
      noFakeData,
      { fr: '- Utilise les références de colonnes et de cellules de ma structure, pas des plages inventées.', en: '- Use the column and cell references from my structure, not invented ranges.' }
    ],
    quality: [
      { fr: '- [ ] La formule utilise les bons séparateurs et noms de fonctions pour la langue de l\'outil.', en: '- [ ] The formula uses the right separators and function names for the tool language.' },
      { fr: '- [ ] Les parenthèses sont équilibrées.', en: '- [ ] Parentheses are balanced.' }
    ]
  }
}

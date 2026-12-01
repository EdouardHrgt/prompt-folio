/**
 * GP-05 — Analyser les risques d'un projet : registre, criticité, matrice, plan d'actions.
 */
import { F } from '../fields.js'
import { PM } from './fields.js'
import { csvFormat, filled, formatIs, modeIs } from '../helpers.js'

export default {
  id: 'gp-05',
  domain: 'gestion-projet',
  kinds: ['analyser'],
  icon: 'shield-alert',
  version: '1.0.0',
  slug: { fr: 'analyser-les-risques', en: 'analyse-project-risks' },
  title: { fr: 'Analyser les risques d\'un projet', en: 'Analyse project risks' },
  summary: {
    fr: 'Registre des risques par catégorie, probabilité × impact, signaux d\'alerte, prévention et plan de secours, matrice de criticité.',
    en: 'Risk register by category, probability × impact, warning signs, prevention and fallback plans, criticality matrix.'
  },

  roles: ['chef-projet-senior', 'pmo', 'directeur-programme'],
  defaultRole: 'chef-projet-senior',
  modes: ['FACTUEL', 'MIXTE'],
  formats: ['TABLEAU', 'CSV'],
  defaults: { MODE: 'MIXTE', FORMAT: 'TABLEAU', INFOS: 'standard', PREVIEW: false, CITATIONS: false },
  response: { audace: false, public: true, longueur: false, tons: null },

  fields: [
    PM.projectName(),
    PM.objective(),
    PM.scope(),
    PM.deadline(),
    PM.budget(),
    PM.team(),
    F.textarea('CONTRAINTES_RISQUES', { fr: 'Contraintes et points de vigilance', en: 'Constraints and watch points' }, {
      help: { fr: 'Dépendances, fournisseurs, nouveautés techniques, réglementation, saisonnalité…', en: 'Dependencies, suppliers, new technology, regulation, seasonality…' }
    }),
    F.table('RISQUES_CONNUS', { fr: 'Risques déjà identifiés', en: 'Risks already identified' }, [
      F.text('risque', { fr: 'Risque', en: 'Risk' }, { required: true }),
      F.text('cause', { fr: 'Cause', en: 'Cause' }),
      F.text('consequence', { fr: 'Conséquence', en: 'Consequence' })
    ], {
      max: 20,
      addLabel: { fr: 'Ajouter un risque', en: 'Add a risk' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : identifier les risques qui menacent vraiment ce projet et donner un plan concret pour les surveiller et les réduire.',
      en: 'Your mission: identify the risks that genuinely threaten this project and give a concrete plan to monitor and reduce them.'
    },
    context: [{ fr: 'J\'analyse les risques du projet décrit dans <projet>.', en: 'I am analysing the risks of the project described in <project>.' }],
    data: [
      { tag: { fr: 'projet', en: 'project' }, items: ['NOM_PROJET', 'OBJECTIF', 'PERIMETRE', 'ECHEANCE', 'BUDGET', 'EQUIPE', 'CONTRAINTES_RISQUES'] },
      {
        tag: { fr: 'risques_connus', en: 'known_risks' },
        items: [{
          key: 'RISQUES_CONNUS',
          render: (rows, v, locale) => rows.filter(r => r.risque?.trim()).map(r => {
            const sep = locale === 'fr' ? ' : ' : ': '
            const parts = [
              r.cause?.trim() && `${locale === 'fr' ? 'cause' : 'cause'}${sep}${r.cause.trim()}`,
              r.consequence?.trim() && `${locale === 'fr' ? 'conséquence' : 'consequence'}${sep}${r.consequence.trim()}`
            ].filter(Boolean)
            return `- ${r.risque.trim()}${parts.length ? ` (${parts.join(locale === 'fr' ? ' ; ' : '; ')})` : ''}`
          }).join('\n')
        }]
      }
    ],
    task: [
      { fr: '1. Identifie 10 à 15 risques, répartis par catégorie : planning, budget, technique, humain, fournisseurs, externe.', en: '1. Identify 10 to 15 risks, grouped by category: schedule, budget, technical, people, suppliers, external.' },
      { fr: '2. Pour chacun : probabilité de 1 à 4, impact de 1 à 4, criticité (probabilité × impact), signal d\'alerte, action de prévention, plan de secours, responsable.', en: '2. For each: probability 1 to 4, impact 1 to 4, criticality (probability × impact), warning sign, prevention action, fallback plan, owner.' },
      { fr: '3. Classe les risques par criticité décroissante.', en: '3. Rank risks by decreasing criticality.' },
      { fr: '4. Présente la matrice probabilité × impact (4 × 4) avec les risques placés dans chaque case.', en: '4. Present the probability × impact matrix (4 × 4) with the risks placed in each cell.', when: formatIs('TABLEAU') },
      { fr: '5. Termine par les 3 risques à traiter cette semaine et la première action pour chacun.', en: '5. End with the 3 risks to address this week and the first action for each.', when: formatIs('TABLEAU') }
    ],
    mode: [
      { fr: '- Uniquement les risques qui découlent des informations fournies.', en: '- Only risks that follow from the information provided.', when: modeIs('FACTUEL') },
      { fr: '- Ajoute les risques classiques de ce type de projet, étiquetés [RISQUE TYPE], à côté de ceux tirés des informations fournies.', en: '- Add the usual risks for this type of project, labelled [TYPICAL RISK], alongside those drawn from the information provided.', when: modeIs('MIXTE') }
    ],
    format: [
      { fr: 'Le registre en tableau | ID | Catégorie | Risque | P | I | Criticité | Signal d\'alerte | Prévention | Plan de secours | Responsable | ; la matrice en tableau Markdown 4 × 4 ; le reste en liste courte.', en: 'The register as a table | ID | Category | Risk | P | I | Criticality | Warning sign | Prevention | Fallback | Owner |; the matrix as a 4 × 4 Markdown table; the rest as a short list.', when: formatIs('TABLEAU') },
      csvFormat(
        { fr: 'ID;Catégorie;Risque;Probabilité;Impact;Criticité;Signal;Prévention;Secours;Responsable', en: 'ID;Category;Risk;Probability;Impact;Criticality;Warning sign;Prevention;Fallback;Owner' },
        { fr: 'Une ligne par risque, triée par criticité décroissante.', en: 'One row per risk, sorted by decreasing criticality.' }
      )
    ],
    constraints: [
      { fr: '- Reprends les risques déjà identifiés et complète-les.', en: '- Include the risks already identified and complete them.', when: filled('RISQUES_CONNUS') },
      { fr: '- Chaque risque est formulé comme un événement possible (« Le fournisseur livre en retard »), pas comme un thème (« Fournisseur »).', en: '- Each risk is phrased as a possible event ("The supplier delivers late"), not a topic ("Supplier").' },
      { fr: '- Les responsables sont des rôles (chef de projet, référent technique), sauf si l\'équipe est nommée.', en: '- Owners are roles (project manager, tech lead), unless the team is named.' },
      { fr: '- Les actions de prévention sont concrètes et vérifiables, pas « surveiller de près ».', en: '- Prevention actions are concrete and checkable, not "monitor closely".' }
    ],
    quality: [
      { fr: '- [ ] Chaque criticité est bien égale à probabilité × impact.', en: '- [ ] Every criticality equals probability × impact.' },
      { fr: '- [ ] Chaque risque a un signal d\'alerte et un responsable.', en: '- [ ] Every risk has a warning sign and an owner.' }
    ]
  }
}

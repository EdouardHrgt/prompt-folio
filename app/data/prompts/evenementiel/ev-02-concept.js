/**
 * EV-02 — Trouver un concept et un thème d'événement.
 */
import { F } from '../fields.js'
import { eventFields } from './fields.js'
import { filled, formatIs, modeIs } from '../helpers.js'

const AMBIANCES = [
  ['festive', 'Festive', 'Festive'],
  ['inspirante', 'Inspirante', 'Inspiring'],
  ['studieuse', 'Studieuse', 'Focused'],
  ['conviviale', 'Conviviale', 'Friendly'],
  ['prestige', 'Prestige', 'Prestige'],
  ['decalee', 'Décalée', 'Quirky']
].map(([value, fr, en]) => ({ value, label: { fr, en }, prompt: { fr: fr.toLowerCase(), en: en.toLowerCase() } }))

const KEYS = ['TYPE_EVENT', 'FORMAT_EVENT', 'PUBLIC_EVENT', 'PARTICIPANTS_NB', 'OBJECTIF_EVENT', 'BUDGET_EVENT']

export default {
  id: 'ev-02',
  domain: 'evenementiel',
  kinds: ['imaginer'],
  icon: 'wand-sparkles',
  version: '1.0.0',
  slug: { fr: 'concept-evenement', en: 'event-concept' },
  title: { fr: 'Trouver un concept d\'événement', en: 'Find an event concept' },
  summary: {
    fr: 'Trois concepts avec leur fil rouge, leurs temps forts, leur décor et leur coût relatif, reliés à votre objectif.',
    en: 'Three concepts with their common thread, highlights, setting and relative cost, tied to your goal.'
  },

  roles: ['directeur-creation', 'chef-projet-evenementiel'],
  defaultRole: 'directeur-creation',
  modes: ['MIXTE', 'CREATIF'],
  formats: ['TEXTE', 'LISTE'],
  defaults: { MODE: 'CREATIF', FORMAT: 'TEXTE', INFOS: 'standard', PREVIEW: false, CITATIONS: false, AUDACE: 3 },
  response: { audace: true, public: false, longueur: false, tons: null },

  fields: [
    ...eventFields(KEYS, { required: ['OBJECTIF_EVENT'] }),
    F.text('MESSAGE_EVENT', { fr: 'Message à faire passer', en: 'Message to get across' }, {
      placeholder: { fr: 'Ex. : on avance ensemble, même à distance', en: 'E.g. we move forward together, even apart' }
    }),
    F.tags('VALEURS', { fr: 'Valeurs de l\'entreprise', en: 'Company values' }),
    F.multichoice('AMBIANCES', { fr: 'Ambiance', en: 'Atmosphere' }, AMBIANCES),
    F.textarea('CONTRAINTES_EVENT', { fr: 'Contraintes', en: 'Constraints' }, {
      placeholder: { fr: 'Ex. : lieu imposé, pas d\'alcool, fin à 22 h', en: 'E.g. fixed venue, no alcohol, ends at 10 pm' }
    })
  ],

  prompt: {
    roleFocus: {
      fr: 'Ta mission : imaginer des concepts dont les participants se souviendront, au service de l\'objectif et réalisables avec le budget.',
      en: 'Your mission: imagine concepts attendees will remember, serving the goal and achievable on the budget.'
    },
    context: [
      { fr: 'Je cherche un concept pour l\'événement décrit dans <evenement>.', en: 'I am looking for a concept for the event described in <event>.' }
    ],
    data: [
      { tag: { fr: 'evenement', en: 'event' }, items: [...KEYS, 'MESSAGE_EVENT', 'VALEURS', 'AMBIANCES', 'CONTRAINTES_EVENT'] }
    ],
    task: [
      { fr: '1. Formule en une phrase ce que les participants doivent ressentir et retenir.', en: '1. State in one sentence what attendees should feel and remember.' },
      {
        fr: '2. Propose 3 concepts différents. Pour chacun : un nom ou un thème, le fil rouge, 3 à 5 temps forts, la scénographie et la décoration, une idée de souvenir pour les participants, le lien avec l\'objectif, un coût relatif (€, €€ ou €€€) et le principal risque.',
        en: '2. Suggest 3 different concepts. For each: a name or theme, the common thread, 3 to 5 highlights, the staging and decor, a keepsake idea for attendees, the link to the goal, a relative cost (€, €€ or €€€) and the main risk.'
      },
      { fr: '3. Recommande un concept et explique pourquoi, au regard de l\'objectif et du budget.', en: '3. Recommend one concept and explain why, given the goal and budget.' },
      { fr: '4. Pour le concept recommandé, liste les types de prestataires à contacter.', en: '4. For the recommended concept, list the kinds of suppliers to contact.' }
    ],
    mode: [
      {
        fr: '- Concepts réalisables rapidement, créativité mesurée (audace {{AUDACE}}/5).',
        en: '- Concepts that can be delivered quickly, measured creativity (boldness {{AUDACE}}/5).',
        when: modeIs('MIXTE')
      },
      {
        fr: '- Explore avec une audace de {{AUDACE}}/5 (1 = sûr, 5 = disruptif) : un des trois concepts peut prendre un vrai risque, les deux autres restent solides.',
        en: '- Explore with boldness {{AUDACE}}/5 (1 = safe, 5 = disruptive): one of the three concepts may take a real risk, the other two stay solid.',
        when: modeIs('CREATIF')
      }
    ],
    format: [
      { fr: 'Une section par concept, avec intertitres, puis la recommandation.', en: 'One section per concept, with headings, then the recommendation.', when: formatIs('TEXTE') },
      { fr: 'Chaque concept en liste courte, puis la recommandation.', en: 'Each concept as a short list, then the recommendation.', when: formatIs('LISTE') }
    ],
    constraints: [
      { fr: '- Aucun concept qui repose sur une marque, un film ou un personnage protégé.', en: '- No concept built on a brand, film or protected character.' },
      { fr: '- Chaque concept respecte les contraintes indiquées.', en: '- Every concept respects the stated constraints.', when: filled('CONTRAINTES_EVENT') }
    ],
    quality: [
      { fr: '- [ ] Les 3 concepts sont réellement différents.', en: '- [ ] The 3 concepts are genuinely different.' },
      { fr: '- [ ] Chaque concept sert explicitement l\'objectif.', en: '- [ ] Every concept explicitly serves the goal.' }
    ]
  }
}

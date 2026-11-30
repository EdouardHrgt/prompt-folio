/**
 * Types de livrables : filtre transversal de l'accueil (« je veux rédiger », « je veux analyser »…).
 * Chaque template déclare `kinds: ['rediger', …]` (un ou deux types, le principal en premier).
 */
export const KINDS = [
  { id: 'rediger', label: { fr: 'Rédiger', en: 'Write' } },
  { id: 'analyser', label: { fr: 'Analyser', en: 'Analyse' } },
  { id: 'organiser', label: { fr: 'Organiser', en: 'Plan' } },
  { id: 'imaginer', label: { fr: 'Imaginer', en: 'Imagine' } },
  { id: 'convaincre', label: { fr: 'Convaincre', en: 'Persuade' } },
  { id: 'coder', label: { fr: 'Coder', en: 'Code' } }
]

export const KIND_IDS = KINDS.map(k => k.id)

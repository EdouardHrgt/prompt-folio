/**
 * Bibliothèque personnelle, gardée dans le navigateur (localStorage « pf-library ») :
 *   - favoris : identifiants de tâches mises en avant à l'accueil ;
 *   - presets : formulaires remplis et nommés, à recharger d'un clic.
 * Rien n'est envoyé nulle part. Export / import en fichier .json pour sauvegarder
 * ou passer d'un appareil à l'autre.
 *
 * L'état est partagé entre tous les composants (une seule lecture du stockage) et chargé
 * au montage uniquement : les pages pré-rendues s'affichent sans, puis se complètent.
 * Les autres onglets ouverts sont tenus à jour (événement « storage »).
 */
const KEY = 'pf-library'
const FORMAT = 'promptailor-library'

const state = reactive({ ready: false, favorites: [], presets: [] })

const clone = value => JSON.parse(JSON.stringify(value))
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

/** Ne garde que des données au bon format (stockage modifié à la main, ancien fichier…). */
function sanitize (data) {
  const favorites = Array.isArray(data?.favorites) ? [...new Set(data.favorites.filter(id => typeof id === 'string'))] : []
  const presets = Array.isArray(data?.presets)
    ? data.presets.filter(p => p && typeof p.id === 'string' && typeof p.templateId === 'string' && typeof p.name === 'string' && p.values && typeof p.values === 'object')
    : []
  return { favorites, presets }
}

function read () {
  try {
    const { favorites, presets } = sanitize(JSON.parse(localStorage.getItem(KEY) || 'null'))
    state.favorites = favorites
    state.presets = presets
  } catch {}
}

function write () {
  try {
    localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, version: 1, favorites: state.favorites, presets: state.presets }))
  } catch {}
}

function load () {
  if (state.ready) return
  read()
  state.ready = true
  window.addEventListener('storage', event => { if (event.key === KEY) read() })
}

export function useLibrary () {
  onMounted(load)

  // ─── Favoris ───
  const isFavorite = id => state.favorites.includes(id)
  function toggleFavorite (id) {
    state.favorites = isFavorite(id) ? state.favorites.filter(f => f !== id) : [...state.favorites, id]
    write()
  }

  // ─── Presets ───
  /** Presets d'une tâche, le plus récent en premier. */
  const presetsFor = templateId => state.presets
    .filter(p => p.templateId === templateId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const getPreset = id => state.presets.find(p => p.id === id)

  /** Enregistre un preset ; un preset du même nom pour la même tâche est remplacé. */
  function savePreset ({ templateId, name, values, version, locale }) {
    const now = new Date().toISOString()
    const existing = state.presets.find(p => p.templateId === templateId && p.name.trim().toLowerCase() === name.trim().toLowerCase())
    if (existing) {
      Object.assign(existing, { name: name.trim(), values: clone(values), version, locale, updatedAt: now })
      write()
      return existing
    }
    const preset = { id: newId(), templateId, name: name.trim(), values: clone(values), version, locale, createdAt: now, updatedAt: now }
    state.presets = [...state.presets, preset]
    write()
    return preset
  }

  function updatePreset (id, patch) {
    const preset = getPreset(id)
    if (!preset) return
    if (patch.values) patch = { ...patch, values: clone(patch.values) }
    Object.assign(preset, patch, { updatedAt: new Date().toISOString() })
    write()
  }

  function removePreset (id) {
    state.presets = state.presets.filter(p => p.id !== id)
    write()
  }

  // ─── Export / import ───
  function exportFile () {
    const data = { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), favorites: state.favorites, presets: state.presets }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = Object.assign(document.createElement('a'), { href: url, download: `promptailor-presets-${data.exportedAt.slice(0, 10)}.json` })
    link.click()
    URL.revokeObjectURL(url)
  }

  /**
   * Fusionne un fichier exporté : favoris ajoutés, presets ajoutés (un preset déjà présent
   * n'est remplacé que par une version plus récente). `knownIds` : tâches existantes.
   * Renvoie { presets, favorites } (nombre d'éléments ajoutés) ou { error }.
   */
  function importText (text, knownIds) {
    let data
    try {
      data = JSON.parse(text)
    } catch {
      return { error: 'invalid' }
    }
    if (data?.format !== FORMAT) return { error: 'invalid' }
    const incoming = sanitize(data)
    const known = id => !knownIds || knownIds.includes(id)

    const favorites = incoming.favorites.filter(id => known(id) && !isFavorite(id))
    state.favorites = [...state.favorites, ...favorites]

    let added = 0
    for (const preset of incoming.presets.filter(p => known(p.templateId))) {
      const current = getPreset(preset.id)
      if (!current) {
        state.presets = [...state.presets, clone(preset)]
        added++
      } else if ((preset.updatedAt || '') > (current.updatedAt || '')) {
        Object.assign(current, clone(preset))
        added++
      }
    }
    write()
    return { presets: added, favorites: favorites.length }
  }

  return {
    library: readonly(state),
    isFavorite,
    toggleFavorite,
    presetsFor,
    getPreset,
    savePreset,
    updatePreset,
    removePreset,
    exportFile,
    importText
  }
}

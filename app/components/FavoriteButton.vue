<script setup>
/** Étoile « favori » d'une tâche (cartes de l'accueil, en-tête de la page de tâche). */
const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, default: '' }
})
const { t } = useLocale()
const { isFavorite, toggleFavorite } = useLibrary()
const active = computed(() => isFavorite(props.id))
const label = computed(() => `${t(active.value ? 'fav.remove' : 'fav.add')}${props.title ? ` : ${props.title}` : ''}`)
</script>

<template>
  <button
    type="button"
    class="fav-btn"
    :class="{ 'is-active': active }"
    :aria-pressed="active"
    :aria-label="label"
    :title="label"
    @click.stop.prevent="toggleFavorite(id)"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" :fill="active ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </svg>
  </button>
</template>

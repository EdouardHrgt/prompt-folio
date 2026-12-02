<script setup>
/**
 * Bandeau proposé quand la langue du navigateur ne correspond pas à celle de la page :
 * « This site is also available in English → » sur une page française, et l'inverse.
 * Pas de redirection automatique (mauvaise pour le référencement, gênante pour l'utilisateur).
 * Fermé ou suivi une fois, il ne revient plus (localStorage).
 * Le texte est écrit dans la langue proposée, pour être compris par le visiteur.
 */
import { UI } from '~/locales/ui.js'

const KEY = 'pf-lang-banner'
const { locale } = useLocale()
const route = useRoute()

// Langue préférée du navigateur, lue au montage seulement (page pré-rendue sans bandeau).
const preferred = ref(null)
const dismissed = ref(false)

onMounted(() => {
  try {
    if (localStorage.getItem(KEY)) return
  } catch {}
  const first = String(navigator.languages?.[0] || navigator.language || '').toLowerCase()
  preferred.value = first.startsWith('fr') ? 'fr' : 'en'
})

const target = computed(() => (!dismissed.value && preferred.value && preferred.value !== locale.value ? preferred.value : null))
const to = computed(() => target.value && { path: localizePath(route.path, target.value), query: route.query, hash: route.hash })
const text = key => UI[target.value][key]

function dismiss () {
  dismissed.value = true
  try {
    localStorage.setItem(KEY, '1')
  } catch {}
}
</script>

<template>
  <div v-if="target" class="locale-banner" role="region" :aria-label="text('banner.label')" :lang="target">
    <div class="container locale-banner-inner">
      <p>
        {{ text('banner.text') }}
        <NuxtLink :to="to" :hreflang="target" @click="dismiss">{{ text('banner.cta') }} →</NuxtLink>
      </p>
      <button type="button" class="icon-btn" :aria-label="text('banner.close')" :title="text('banner.close')" @click="dismiss">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>

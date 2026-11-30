<script setup>
import { DOMAINS } from '~/data/prompts/index.js'
import { KINDS } from '~/data/prompts/kinds.js'
import { LLM_LINKS } from '~/locales/ui.js'

const { t, l } = useLocale()
const route = useRoute()
const router = useRouter()

const activeDomains = DOMAINS.filter(d => !d.comingSoon)
const soonDomains = DOMAINS.filter(d => d.comingSoon)

// Phrase d'accroche : le texte autour de {llms}, puis les IA en liens séparés par « , » et « ou ».
const subtitle = computed(() => {
  const [before, after = ''] = t('home.subtitle').split('{llms}')
  return { before, after }
})
const separator = i => (i === LLM_LINKS.length - 1 ? '' : i === LLM_LINKS.length - 2 ? ` ${t('list.or')} ` : ', ')

// ─── Filtre : type de livrable + recherche libre ───────────────
const kind = ref('')
const query = ref('')

// Minuscules et sans accents, pour que « reecrire » trouve « Réécrire ».
const normalize = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// La recherche porte sur le titre, le résumé et le nom du domaine, dans la langue affichée.
const matchesQuery = (tpl, domain) => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const haystack = normalize(`${l(tpl.title)} ${l(tpl.summary)} ${l(domain.label)}`)
  return words.every(word => haystack.includes(word))
}

// Nombre de tâches par type, parmi celles qui correspondent à la recherche.
const kindCounts = computed(() => {
  const counts = { '': 0 }
  for (const domain of activeDomains) {
    for (const tpl of domain.templates) {
      if (!matchesQuery(tpl, domain)) continue
      counts[''] += 1
      for (const k of tpl.kinds) counts[k] = (counts[k] || 0) + 1
    }
  }
  return counts
})

const visibleDomains = computed(() => activeDomains
  .map(domain => ({
    ...domain,
    templates: domain.templates.filter(tpl => (!kind.value || tpl.kinds.includes(kind.value)) && matchesQuery(tpl, domain))
  }))
  .filter(domain => domain.templates.length))

const visibleCount = computed(() => visibleDomains.value.reduce((n, d) => n + d.templates.length, 0))

function resetFilters () {
  kind.value = ''
  query.value = ''
}

// L'URL garde le filtre (?type=rediger&q=email) : on peut la partager ou revenir en arrière.
// Lue au montage seulement : la page est générée en statique, sans paramètres.
onMounted(() => {
  const type = String(route.query.type || '')
  if (KINDS.some(k => k.id === type)) kind.value = type
  query.value = String(route.query.q || '')
})
watch([kind, query], ([type, q]) => {
  router.replace({ query: { ...(type && { type }), ...(q.trim() && { q: q.trim() }) } })
})

useHead(() => ({ title: `Promptfolio — ${t('app.tagline')}` }))
</script>

<template>
  <div class="container">
    <section class="hero">
      <h1>{{ t('home.title') }}</h1>
      <p class="muted">
        {{ subtitle.before }}<template v-for="(llm, i) in LLM_LINKS" :key="llm.name"><a class="llm-link" :href="llm.url" target="_blank" rel="noopener">{{ llm.name }}</a>{{ separator(i) }}</template>{{ subtitle.after }}
      </p>
    </section>

    <section class="filters" :aria-label="t('home.filters')">
      <input
        v-model="query"
        type="search"
        class="filter-search"
        :placeholder="t('home.search')"
        :aria-label="t('home.search')"
      >
      <div class="filter-kinds" role="group" :aria-label="t('home.filterBy')">
        <button
          v-for="k in [{ id: '', label: null }, ...KINDS]"
          :key="k.id || 'all'"
          type="button"
          class="filter-chip"
          :class="{ 'is-selected': kind === k.id }"
          :aria-pressed="kind === k.id"
          :disabled="Boolean(k.id) && !kindCounts[k.id]"
          @click="kind = k.id"
        >
          {{ k.label ? l(k.label) : t('home.all') }}
          <span class="filter-count">{{ kindCounts[k.id] || 0 }}</span>
        </button>
      </div>
    </section>

    <section v-for="domain in visibleDomains" :key="domain.id" class="domain">
      <header class="domain-head">
        <h2 class="domain-title">
          <DomainIcon :name="domain.icon" />
          {{ l(domain.label) }}
        </h2>
      </header>
      <p v-if="domain.summary" class="muted">{{ l(domain.summary) }}</p>

      <ul class="card-grid">
        <li v-for="tpl in domain.templates" :key="tpl.id">
          <NuxtLink :to="`/prompt/${tpl.id}`" class="card card-link">
            <strong>{{ l(tpl.title) }}</strong>
            <span class="muted small">{{ l(tpl.summary) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <p v-if="!visibleCount" class="empty-state" aria-live="polite">
      {{ t('home.noResult') }}
      <button type="button" class="link-btn" @click="resetFilters">{{ t('home.reset') }}</button>
    </p>

    <p v-if="soonDomains.length" class="muted">
      {{ t('home.soonDomains') }}
      <span v-for="domain in soonDomains" :key="domain.id" class="badge badge-icon">
        <DomainIcon :name="domain.icon" />{{ l(domain.label) }}
      </span>
    </p>
  </div>
</template>

<script setup>
/**
 * « Mon espace » en tête des tâches de l'accueil : favoris et presets enregistrés dans ce
 * navigateur. Affiché seulement s'il y a au moins un favori ou un preset (après le montage).
 */
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'

const { t, l, lp, locale } = useLocale()
const { library, removePreset, exportFile } = useLibrary()

// Tâches par identifiant (avec le domaine, pour la couleur et l'icône)
const TASKS = Object.fromEntries([
  ...DOMAINS.flatMap(d => d.templates.map(tpl => [tpl.id, { tpl, domainId: d.id }])),
  [CUSTOM_TEMPLATE.id, { tpl: CUSTOM_TEMPLATE, domainId: 'sur-mesure' }]
])

const favorites = computed(() => library.favorites.map(id => TASKS[id]).filter(Boolean))
const presets = computed(() => library.presets
  .filter(p => TASKS[p.templateId])
  .slice()
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
const visible = computed(() => library.ready && (favorites.value.length || presets.value.length))

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' }))
const when = iso => dateFormat.value.format(new Date(iso))

const confirming = ref('')
const message = ref(null)
function remove (preset) {
  if (confirming.value !== preset.id) {
    confirming.value = preset.id
    return
  }
  removePreset(preset.id)
  confirming.value = ''
  message.value = { type: 'ok', text: t('preset.deleted', { name: preset.name }) }
}

</script>

<template>
  <section v-if="visible" id="mon-espace" class="my-space" :aria-labelledby="'my-space-title'">
    <header class="my-space-head">
      <h3 id="my-space-title" class="domain-title">
        <DomainIcon name="star" />
        {{ t('space.title') }}
      </h3>
      <div class="my-space-tools">
        <ImportButton @done="message = $event" />
        <button type="button" class="btn btn-small" @click="exportFile">{{ t('space.export') }}</button>
      </div>
    </header>
    <p class="muted small">{{ t('space.intro') }}</p>
    <p v-if="message" class="small" :class="message.type === 'error' ? 'field-error' : 'preset-message'" role="status">{{ message.text }}</p>

    <template v-if="favorites.length">
      <h4 class="my-space-sub">{{ t('space.favorites') }}</h4>
      <ul class="card-grid">
        <li v-for="{ tpl, domainId } in favorites" :key="tpl.id" class="task-item" :class="`dom-${domainId}`">
          <NuxtLink :to="lp(`/prompt/${tpl.id}`)" class="card card-link task-card">
            <TaskIcon :name="tpl.icon" />
            <span class="task-card-text">
              <strong class="task-card-title">{{ l(tpl.title) }}</strong>
              <span class="muted small task-card-summary">{{ l(tpl.summary) }}</span>
            </span>
          </NuxtLink>
          <FavoriteButton :id="tpl.id" :title="l(tpl.title)" />
        </li>
      </ul>
    </template>

    <template v-if="presets.length">
      <h4 class="my-space-sub">{{ t('space.presets') }}</h4>
      <ul class="preset-cards">
        <li v-for="preset in presets" :key="preset.id" :class="`dom-${TASKS[preset.templateId].domainId}`">
          <NuxtLink :to="{ path: lp(`/prompt/${preset.templateId}`), query: { preset: preset.id } }" class="card card-link preset-card">
            <TaskIcon :name="TASKS[preset.templateId].tpl.icon" />
            <span class="task-card-text">
              <strong class="task-card-title">{{ preset.name }}</strong>
              <span class="muted small">{{ l(TASKS[preset.templateId].tpl.title) }} · {{ when(preset.updatedAt) }}</span>
            </span>
          </NuxtLink>
          <button type="button" class="btn-link small preset-delete" @click="remove(preset)">
            {{ confirming === preset.id ? t('preset.confirmDelete') : t('preset.delete') }}<span class="sr-only"> : {{ preset.name }}</span>
          </button>
        </li>
      </ul>
    </template>
  </section>
</template>

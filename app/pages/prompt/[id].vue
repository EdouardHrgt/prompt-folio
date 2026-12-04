<script setup>
import { getTemplate } from '~/data/prompts/index.js'

const route = useRoute()
const found = getTemplate(route.params.id)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

const { template, domain } = found
const { t, l, lp, locale } = useLocale()
const form = usePromptForm(template)
const lib = useLibrary()

// Seule la section « contexte » est ouverte au départ.
const open = reactive(Object.fromEntries(form.steps.map(s => [s.id, s.id === 'contexte'])))

// Prompt sur mesure : la recherche sans résultat de l'accueil arrive avec ?objectif=… (lu au montage, site statique).
// Preset ouvert depuis l'accueil : ?preset=… (après le brouillon, qu'il remplace).
onMounted(() => {
  const text = String(route.query.objectif || '').trim().slice(0, 500)
  if (template.prefill && text) form.values[template.prefill] = text
  const preset = lib.getPreset(String(route.query.preset || ''))
  if (preset?.templateId === template.id) loadPreset(preset)
})

// ─── Presets : formulaires enregistrés et nommés (useLibrary) ───
const currentPresetId = ref('')
const notice = ref(null)
let noticeTimer
function say (text, type = 'ok') {
  notice.value = { type, text }
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = null }, 4000)
}
onBeforeUnmount(() => clearTimeout(noticeTimer))

function loadPreset (preset) {
  form.applyValues(preset.values, preset.locale, { fresh: true })
  currentPresetId.value = preset.id
  say(t('preset.loaded', { name: preset.name }))
}
function updateCurrent (preset) {
  lib.updatePreset(preset.id, { values: form.values, version: template.version, locale: locale.value })
  currentPresetId.value = preset.id
  say(t('preset.updated', { name: preset.name }))
}

// Fenêtre « Enregistrer ce formulaire » (élément <dialog> natif : focus et Échap gérés par le navigateur)
const dialogEl = ref(null)
const presetName = ref('')
const nameError = ref(false)
function openSave () {
  presetName.value = lib.getPreset(currentPresetId.value)?.name || l(template.title)
  nameError.value = false
  dialogEl.value?.showModal()
  nextTick(() => dialogEl.value?.querySelector('input')?.select())
}
function confirmSave () {
  if (!presetName.value.trim()) {
    nameError.value = true
    return
  }
  const preset = lib.savePreset({ templateId: template.id, name: presetName.value, values: form.values, version: template.version, locale: locale.value })
  currentPresetId.value = preset.id
  dialogEl.value?.close()
  say(t('preset.saved', { name: preset.name }))
}
const mobileTab = ref('form')

/** Amène l'utilisateur sur un champ à compléter (depuis l'aperçu). */
async function goTo (item) {
  form.attempted.value = true
  open[item.step] = true
  mobileTab.value = 'form'
  await nextTick()
  const target = document.getElementById(`field-${item.key}`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  target?.querySelector('input, textarea, select, button')?.focus({ preventScroll: true })
}

// SEO : titre et description de la tâche, fil d'Ariane en données structurées.
useSeo(({ abs }) => ({
  title: t('prompt.metaTitle', { title: l(template.title) }),
  description: l(template.summary),
  path: `/prompt/${template.id}`,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('nav.home'), item: abs('/') },
      { '@type': 'ListItem', position: 2, name: l(domain.label), item: abs(domain.href ?? `/#domaine-${domain.id}`) },
      { '@type': 'ListItem', position: 3, name: l(template.title) }
    ]
  }
}))
</script>

<template>
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <NuxtLink :to="lp('/')">{{ t('nav.home') }}</NuxtLink> / {{ l(domain.label) }}
    </nav>

    <header class="page-head">
      <div class="page-title-row">
        <h1>{{ l(template.title) }}</h1>
        <FavoriteButton :id="template.id" :title="l(template.title)" />
      </div>
      <p class="muted">{{ l(template.summary) }}</p>
      <p v-if="template.warning" class="notice small">{{ l(template.warning) }}</p>
      <p class="small why-link">{{ t('prompt.why') }} <NuxtLink :to="lp('/comment-bien-prompter#structure')">{{ t('prompt.whyLink') }} →</NuxtLink></p>
    </header>

    <PresetMenu :template-id="template.id" :current-id="currentPresetId" @load="loadPreset" @update="updateCurrent" />

    <!-- Mobile : bascule entre le formulaire et le prompt (boutons à bascule, pas des onglets ARIA). -->
    <div class="mobile-tabs" role="group" :aria-label="t('preview.tabsLabel')">
      <button type="button" class="btn btn-small" :aria-pressed="mobileTab === 'form'" @click="mobileTab = 'form'">
        {{ t('preview.tabForm') }}
      </button>
      <button type="button" class="btn btn-small" :aria-pressed="mobileTab === 'prompt'" @click="mobileTab = 'prompt'">
        {{ t('preview.tabPrompt') }}
      </button>
    </div>

    <div class="generator" :data-tab="mobileTab">
      <form class="generator-form" novalidate @submit.prevent>
        <PromptSection
          v-for="(step, i) in form.steps"
          :id="`step-${step.id}`"
          :key="step.id"
          v-model:open="open[step.id]"
          :index="i + 1"
          :title="l(step.label)"
          :summary="form.summary(step)"
          :status="form.status(step)"
        >
          <template v-for="block in form.blocks(step)" :key="block.key">
            <fieldset v-if="block.group" class="field-group">
              <legend>{{ l(block.label) }}</legend>
              <PromptField
                v-for="field in block.fields"
                :key="field.key"
                v-model="form.values[field.key]"
                :field="field"
                :values="form.values"
                :errors="form.fieldErrors(field.key)"
                :show-errors="form.attempted.value"
              />
            </fieldset>

            <details v-else-if="block.advanced" class="advanced">
              <summary>{{ t('form.customize') }}</summary>
              <PromptField
                v-for="field in block.fields"
                :key="field.key"
                v-model="form.values[field.key]"
                :field="field"
                :values="form.values"
                :errors="form.fieldErrors(field.key)"
                :show-errors="form.attempted.value"
              />
            </details>

            <template v-else>
              <PromptField
                v-for="field in block.fields"
                :key="field.key"
                v-model="form.values[field.key]"
                :field="field"
                :values="form.values"
                :errors="form.fieldErrors(field.key)"
                :show-errors="form.attempted.value"
              />
            </template>
          </template>
        </PromptSection>
      </form>

      <PromptPreview
        :prompt="form.prompt.value"
        :stats="form.stats.value"
        :missing="form.missing.value"
        :attach-reminder="form.hasAttachments.value"
        :filename="`promptailor-${template.id}`"
        :notice="notice"
        @go-to="goTo"
        @reset="form.reset(); currentPresetId = ''"
        @save="openSave"
      />
    </div>

    <dialog ref="dialogEl" class="save-dialog" aria-labelledby="save-title">
      <form method="dialog" novalidate @submit.prevent="confirmSave">
        <h2 id="save-title">{{ t('preset.saveTitle') }}</h2>
        <label for="preset-name" class="field-label">{{ t('preset.nameLabel') }}</label>
        <input
          id="preset-name"
          v-model="presetName"
          type="text"
          maxlength="80"
          :placeholder="t('preset.namePlaceholder')"
          :aria-invalid="nameError"
          :aria-describedby="nameError ? 'preset-name-error preset-hint' : 'preset-hint'"
          @input="nameError = false"
        >
        <p v-if="nameError" id="preset-name-error" class="field-error">{{ t('preset.nameRequired') }}</p>
        <p id="preset-hint" class="small muted">{{ t('preset.saveHint') }}</p>
        <div class="save-dialog-actions">
          <button type="button" class="btn btn-ghost" @click="dialogEl.close()">{{ t('preset.cancel') }}</button>
          <button type="submit" class="btn btn-primary">{{ t('preset.save') }}</button>
        </div>
      </form>
    </dialog>
  </div>
</template>

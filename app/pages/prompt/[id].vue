<script setup>
import { getTemplate } from '~/data/prompts/index.js'

const route = useRoute()
const found = getTemplate(route.params.id)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

const { template, domain } = found
const { t, l, lp } = useLocale()
const form = usePromptForm(template)

// Seule la section « contexte » est ouverte au départ.
const open = reactive(Object.fromEntries(form.steps.map(s => [s.id, s.id === 'contexte'])))

// Prompt sur mesure : la recherche sans résultat de l'accueil arrive avec ?objectif=… (lu au montage, site statique).
onMounted(() => {
  const text = String(route.query.objectif || '').trim().slice(0, 500)
  if (template.prefill && text) form.values[template.prefill] = text
})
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
      <h1>{{ l(template.title) }}</h1>
      <p class="muted">{{ l(template.summary) }}</p>
      <p v-if="template.warning" class="notice small">{{ l(template.warning) }}</p>
      <p class="small why-link">{{ t('prompt.why') }} <NuxtLink :to="lp('/comment-bien-prompter#structure')">{{ t('prompt.whyLink') }} →</NuxtLink></p>
    </header>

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
        @go-to="goTo"
        @reset="form.reset()"
      />
    </div>
  </div>
</template>

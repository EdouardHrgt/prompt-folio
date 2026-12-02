<script setup>
/**
 * Page d'erreur : 404 (page ou tâche introuvable) et erreurs inattendues.
 * Pour une 404 : une recherche (renvoie vers l'accueil filtré) et les domaines pour repartir.
 */
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'

const props = defineProps({ error: { type: Object, default: null } })
const { t, l, lp } = useLocale()

const notFound = computed(() => props.error?.statusCode === 404)
const domains = DOMAINS.filter(d => !d.comingSoon)
const query = ref('')

// Quitte la page d'erreur vers une autre page du site, dans la langue de l'adresse demandée.
const go = path => clearError({ redirect: lp(path) })
const reload = () => window.location.reload()
const search = () => go(query.value.trim() ? `/?q=${encodeURIComponent(query.value.trim())}#taches` : '/')

useHead(() => ({
  title: `${notFound.value ? t('error.title404') : t('error.title')} — Promptailor`,
  // Une page d'erreur ne doit pas être indexée.
  meta: [{ name: 'robots', content: 'noindex' }]
}))
</script>

<template>
  <NuxtLayout>
    <div class="container error-page">
      <p class="error-code" aria-hidden="true">{{ notFound ? '404' : error?.statusCode || '!' }}</p>
      <h1>{{ notFound ? t('error.title404') : t('error.title') }}</h1>
      <p class="error-text muted">{{ notFound ? t('error.text404') : t('error.text') }}</p>

      <template v-if="notFound">
        <form class="error-search" role="search" @submit.prevent="search">
          <label for="error-search-input" class="sr-only">{{ t('home.search') }}</label>
          <input id="error-search-input" v-model="query" type="search" :placeholder="t('home.search')">
          <button type="submit" class="btn btn-gradient">{{ t('error.search') }}</button>
        </form>

        <p class="error-custom">
          {{ t('error.custom') }}
          <a :href="lp(`/prompt/${CUSTOM_TEMPLATE.id}`)" @click.prevent="go(`/prompt/${CUSTOM_TEMPLATE.id}`)">{{ t('home.customCta') }} →</a>
        </p>

        <h2 class="error-subtitle">{{ t('error.browse') }}</h2>
        <ul class="error-domains">
          <li v-for="domain in domains" :key="domain.id">
            <a
              :href="lp(`/#domaine-${domain.id}`)"
              class="error-domain"
              :class="`dom-${domain.id}`"
              @click.prevent="go(`/#domaine-${domain.id}`)"
            >
              <DomainIcon :name="domain.icon" />
              <span>{{ l(domain.label) }}</span>
              <span class="error-domain-count muted">{{ domain.templates.length }}</span>
            </a>
          </li>
        </ul>
      </template>

      <div class="error-actions">
        <button type="button" class="btn" :class="notFound ? '' : 'btn-gradient'" @click="go('/')">← {{ t('error.back') }}</button>
        <button v-if="!notFound" type="button" class="btn" @click="reload">{{ t('error.reload') }}</button>
      </div>
    </div>
  </NuxtLayout>
</template>

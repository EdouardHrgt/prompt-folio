<script setup>
/** Bouton « Importer » : lit un export .json de la bibliothèque et annonce le résultat. */
import { CUSTOM_TEMPLATE, DOMAINS } from '~/data/prompts/index.js'

const emit = defineEmits(['done'])
const { t } = useLocale()
const { importText } = useLibrary()
const input = ref(null)
const KNOWN = [...DOMAINS.flatMap(d => d.templates), CUSTOM_TEMPLATE].map(tpl => tpl.id)

async function onFile (event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  const result = importText(await file.text(), KNOWN)
  emit('done', result.error
    ? { type: 'error', text: t('space.importError') }
    : { type: 'ok', text: t('space.imported', { p: result.presets, f: result.favorites }) })
}
</script>

<template>
  <button type="button" class="btn btn-small" @click="input.click()">{{ t('space.import') }}</button>
  <input ref="input" type="file" accept="application/json,.json" class="sr-only" tabindex="-1" aria-hidden="true" @change="onFile">
</template>

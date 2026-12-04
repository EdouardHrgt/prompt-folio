<script setup>
/**
 * « Mes presets » en haut du formulaire d'une tâche : recharger, mettre à jour avec le
 * formulaire actuel, renommer, supprimer. Visible après le montage (stockage du navigateur).
 */
const props = defineProps({
  templateId: { type: String, required: true },
  currentId: { type: String, default: '' }
})
const emit = defineEmits(['load', 'update'])
const { t, locale } = useLocale()
const { library, presetsFor, updatePreset, removePreset, exportFile } = useLibrary()

const presets = computed(() => presetsFor(props.templateId))
const open = ref(false)
const renaming = ref('')
const newName = ref('')
const confirming = ref('')
const message = ref(null)

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))
const when = iso => dateFormat.value.format(new Date(iso))

function startRename (preset) {
  renaming.value = preset.id
  newName.value = preset.name
  nextTick(() => document.getElementById(`rename-${preset.id}`)?.focus())
}
function confirmRename (preset) {
  if (newName.value.trim()) updatePreset(preset.id, { name: newName.value.trim() })
  renaming.value = ''
}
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
  <div v-if="library.ready" class="preset-menu">
    <details :open="open" @toggle="open = $event.target.open">
      <summary>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
        {{ t('preset.menu', { n: presets.length }) }}
      </summary>

      <div class="preset-panel">
        <p v-if="!presets.length" class="small muted">{{ t('preset.empty') }}</p>
        <ul v-else class="preset-list">
          <li v-for="preset in presets" :key="preset.id" :class="{ 'is-current': preset.id === currentId }">
            <div v-if="renaming === preset.id" class="preset-rename">
              <label :for="`rename-${preset.id}`" class="sr-only">{{ t('preset.nameLabel') }}</label>
              <input :id="`rename-${preset.id}`" v-model="newName" type="text" maxlength="80" @keydown.enter.prevent="confirmRename(preset)" @keydown.esc="renaming = ''">
              <button type="button" class="btn btn-small" @click="confirmRename(preset)">OK</button>
            </div>
            <template v-else>
              <button type="button" class="preset-name" @click="emit('load', preset); open = false">
                <strong>{{ preset.name }}</strong>
                <span class="small muted">{{ when(preset.updatedAt) }}<template v-if="preset.id === currentId"> · {{ t('preset.current') }}</template></span>
              </button>
              <div class="preset-actions">
                <button type="button" class="btn-link small" :title="t('preset.updateHint')" @click="emit('update', preset)">{{ t('preset.update') }}</button>
                <button type="button" class="btn-link small" @click="startRename(preset)">{{ t('preset.rename') }}</button>
                <button type="button" class="btn-link small preset-delete" @click="remove(preset)">{{ confirming === preset.id ? t('preset.confirmDelete') : t('preset.delete') }}</button>
              </div>
            </template>
          </li>
        </ul>
        <div class="preset-tools">
          <ImportButton @done="message = $event" />
          <button v-if="library.presets.length || library.favorites.length" type="button" class="btn btn-small" @click="exportFile">{{ t('space.export') }}</button>
          <span class="small muted">{{ t('space.local') }}</span>
        </div>
      </div>
    </details>
    <p v-if="message" class="small" :class="message.type === 'error' ? 'field-error' : 'preset-message'" role="status">{{ message.text }}</p>
  </div>
</template>

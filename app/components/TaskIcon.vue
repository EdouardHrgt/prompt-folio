<script setup>
/**
 * Icône d'une tâche (clé `icon` du template), dans une pastille teintée de la couleur du domaine.
 * La couleur vient de la variable CSS --dom, posée par la classe `dom-<id du domaine>` d'un parent.
 */
import { TASK_ICONS } from '~/data/prompts/icons.js'

defineProps({ name: { type: String, default: '' } })
</script>

<template>
  <span class="task-icon" aria-hidden="true">
    <!-- Contenu statique de data/prompts/icons.js : aucune donnée saisie par l'utilisateur. -->
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
      v-html="TASK_ICONS[name] || '<circle cx=&quot;12&quot; cy=&quot;12&quot; r=&quot;8&quot; />'"
    />
  </span>
</template>

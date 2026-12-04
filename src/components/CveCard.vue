<template>
  <article
    class="flex items-start justify-between gap-4 rounded-box border-l-4 bg-base-100 p-4 shadow-sm"
    :class="borderClass"
  >
    <div class="flex flex-col items-start gap-1">
      <span class="badge badge-neutral badge-sm">{{ cve.stack }}</span>
      <h3 class="font-semibold">{{ cve.id }} - {{ cve.title }}</h3>
      <p class="text-sm opacity-80">{{ cve.description }}</p>
    </div>

    <div class="flex flex-col items-end gap-2">
      <span class="badge badge-soft" :class="badgeClass">
        {{ severityLabel }} ({{ cve.cvss.toFixed(1) }})
      </span>
      <button
        type="button"
        class="btn btn-sm"
        :aria-pressed="pinned"
        @click="emit('toggle-pin', cve.id)"
      >
        {{ pinned ? "Retirer de À patcher" : "À patcher" }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";

// La CVE à afficher, et si elle est épinglée
const props = defineProps({
  cve: {
    type: Object,
    required: true,
    // Pas d'id ou de titre : on refuse
    validator: (value) =>
      typeof value.id === "string" && typeof value.title === "string",
  },
  pinned: {
    type: Boolean,
    default: false,
  },
});

// Quand on clique sur le bouton, on prévient le parent
const emit = defineEmits({
  "toggle-pin": (id) => typeof id === "string",
});

// Couleur de la bordure
const borderClass = computed(() => {
  if (props.cve.cvss >= 9) return "border-error";
  if (props.cve.cvss >= 7) return "border-warning";
  return "border-success";
});

// Couleur du badge
const badgeClass = computed(() => {
  if (props.cve.cvss >= 9) return "badge-error";
  if (props.cve.cvss >= 7) return "badge-warning";
  return "badge-success";
});

// Texte du badge
const severityLabel = computed(() => {
  if (props.cve.cvss >= 9) return "Critique";
  if (props.cve.cvss >= 7) return "Élevée";
  return "Modérée";
});
</script>

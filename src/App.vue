<template>
  <main>
    <h1>DevPulse</h1>

    <label for="search">Rechercher</label>
    <input id="search" v-model="search" type="text" />

    <label for="severity">Sévérité</label>
    <select id="severity" v-model="severity">
      <option>Toutes</option>
      <option>Critique</option>
      <option>Élevée</option>
      <option>Modérée</option>
    </select>
    <p>Total : {{ cves.length }} / Filtrées : {{ filteredCves.length }}</p>
    <div>
      <CveCard
        v-for="cve in filteredCves"
        :key="cve.id"
        :cve="cve"
        :pinned="pins.includes(cve.id)"
        @toggle-pin="togglePin"
      />
    </div>
  </main>
</template>

<script setup>
import { useCveFeed } from "./composables/useCveFeed";
import CveCard from "./components/CveCard.vue";

const { cves, filteredCves, search, severity, pins, togglePin } = useCveFeed();
</script>

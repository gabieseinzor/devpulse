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
    <ul>
      <li v-for="cve in filteredCves" :key="cve.id">
        {{ cve.id }} - {{ cve.title }}
      </li>
    </ul>
  </main>
</template>

<script setup>
import { useCveFeed } from "./composables/useCveFeed";

const { cves, filteredCves, search, severity } = useCveFeed();
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 p-6">
    <h1 class="text-2xl font-bold">DevPulse - Veille CVE</h1>

    <div class="stats w-full shadow">
      <div class="stat place-items-center">
        <div class="stat-title">CVE affichées</div>
        <div class="stat-value">{{ filteredCves.length }}</div>
        <div class="stat-desc">sur {{ cves.length }} au total</div>
      </div>
      <div class="stat place-items-center">
        <div class="stat-title">À patcher</div>
        <div class="stat-value text-warning">{{ pins.length }}</div>
      </div>
    </div>

    <div class="grid items-start gap-6 md:grid-cols-[1fr_2fr]">
      <!-- Colonne de gauche : le formulaire -->
      <CveForm
        :stacks="['Vue', 'Node.js', 'Docker', 'SQL', 'Autre']"
        @add-cve="addCve"
      />

      <!-- Colonne de droite : filtres et liste -->
      <div class="space-y-6">
        <div class="grid gap-4 rounded-box bg-base-200 p-4 md:grid-cols-3">
          <div class="flex flex-col gap-1">
            <label for="search" class="font-semibold">Rechercher</label>
            <input
              id="search"
              v-model="search"
              type="text"
              class="input w-full"
              placeholder="Id ou titre..."
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="severity" class="font-semibold">Sévérité</label>
            <select id="severity" v-model="severity" class="select w-full">
              <option>Toutes</option>
              <option>Critique</option>
              <option>Élevée</option>
              <option>Modérée</option>
            </select>
          </div>

          <div class="flex flex-col gap-1">
            <label for="stack" class="font-semibold">Stack</label>
            <select id="stack" v-model="stack" class="select w-full">
              <option>Toutes</option>
              <option>Vue</option>
              <option>Node.js</option>
              <option>Docker</option>
              <option>SQL</option>
              <option>Autre</option>
            </select>
          </div>

          <label class="flex items-center gap-2 md:col-span-3">
            <input v-model="pinnedOnly" type="checkbox" class="checkbox" />
            Afficher seulement les CVE à patcher
          </label>
        </div>

        <div class="space-y-3">
          <CveCard
            v-for="cve in filteredCves"
            :key="cve.id"
            :cve="cve"
            :pinned="pins.includes(cve.id)"
            @toggle-pin="togglePin"
          />
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { useCveFeed } from "./composables/useCveFeed";
import CveCard from "./components/CveCard.vue";
import CveForm from "./components/CveForm.vue";

const {
  cves,
  filteredCves,
  search,
  severity,
  stack,
  pinnedOnly,
  pins,
  togglePin,
  addCve,
} = useCveFeed();
</script>

<template>
  <form
    class="space-y-3 rounded-box bg-base-100 p-4 shadow-sm"
    novalidate
    @submit.prevent="submit"
  >
    <h2 class="font-semibold">Déclarer une alerte interne</h2>

    <div class="flex flex-col gap-1">
      <label for="form-id">Identifiant CVE *</label>
      <input
        id="form-id"
        v-model="form.id"
        class="input w-full"
        placeholder="CVE-2026-12345"
        :aria-invalid="errors.id ? 'true' : 'false'"
        :aria-describedby="errors.id ? 'form-id-error' : undefined"
      />
      <p v-if="errors.id" id="form-id-error" role="alert" class="text-error">
        {{ errors.id }}
      </p>
    </div>

    <div class="flex flex-col gap-1">
      <label for="form-title">Titre *</label>
      <input
        id="form-title"
        v-model="form.title"
        class="input w-full"
        :aria-invalid="errors.title ? 'true' : 'false'"
        :aria-describedby="errors.title ? 'form-title-error' : undefined"
      />
      <p
        v-if="errors.title"
        id="form-title-error"
        role="alert"
        class="text-error"
      >
        {{ errors.title }}
      </p>
    </div>

    <div class="flex flex-col gap-1">
      <label for="form-cvss">Score CVSS (0 - 10) *</label>
      <input
        id="form-cvss"
        v-model="form.cvss"
        type="number"
        step="0.1"
        class="input w-full"
        :aria-invalid="errors.cvss ? 'true' : 'false'"
        :aria-describedby="errors.cvss ? 'form-cvss-error' : undefined"
      />
      <p
        v-if="errors.cvss"
        id="form-cvss-error"
        role="alert"
        class="text-error"
      >
        {{ errors.cvss }}
      </p>
    </div>

    <div class="flex flex-col gap-1">
      <label for="form-stack">Stack concernée *</label>
      <select
        id="form-stack"
        v-model="form.stack"
        class="select w-full"
        :aria-invalid="errors.stack ? 'true' : 'false'"
        :aria-describedby="errors.stack ? 'form-stack-error' : undefined"
      >
        <option value="">-- Choisir --</option>
        <option v-for="s in stacks" :key="s" :value="s">{{ s }}</option>
      </select>
      <p
        v-if="errors.stack"
        id="form-stack-error"
        role="alert"
        class="text-error"
      >
        {{ errors.stack }}
      </p>
    </div>

    <div class="flex flex-col gap-1">
      <label for="form-description">Description technique *</label>
      <textarea
        id="form-description"
        v-model="form.description"
        class="textarea w-full"
        :aria-invalid="errors.description ? 'true' : 'false'"
        :aria-describedby="
          errors.description ? 'form-description-error' : undefined
        "
      ></textarea>
      <p
        v-if="errors.description"
        id="form-description-error"
        role="alert"
        class="text-error"
      >
        {{ errors.description }}
      </p>
    </div>

    <button type="submit" class="btn btn-neutral">Déclarer l'alerte</button>
  </form>
</template>

<script setup>
import { reactive } from "vue";

// La liste des stacks vient du parent
const props = defineProps({
  stacks: {
    type: Array,
    required: true,
    validator: (value) => value.every((item) => typeof item === "string"),
  },
});

// Quand le formulaire est bon, on envoie la CVE au parent
const emit = defineEmits({
  "add-cve": (cve) => typeof cve === "object" && cve !== null,
});

const ID_PATTERN = /^CVE-\d{4}-\d{5}$/;

// Ce que la personne a écrit
const form = reactive({
  id: "",
  title: "",
  cvss: "",
  stack: "",
  description: "",
});

// Un message par champ, vide si le champ est bon
const errors = reactive({
  id: "",
  title: "",
  cvss: "",
  stack: "",
  description: "",
});

// Je vérifie chaque champ un par un
function validate() {
  errors.id = ID_PATTERN.test(form.id) ? "" : "Format attendu : CVE-AAAA-NNNNN";
  errors.title =
    form.title.trim().length >= 5
      ? ""
      : "Le titre doit faire au moins 5 caractères";

  const score = Number(form.cvss);
  const scoreOk = form.cvss !== "" && score >= 0 && score <= 10;
  errors.cvss = scoreOk ? "" : "Le score doit être un nombre entre 0 et 10";

  errors.stack = props.stacks.includes(form.stack)
    ? ""
    : "Choisissez une stack";
  errors.description =
    form.description.trim() !== "" ? "" : "La description est obligatoire";

  // Le formulaire est bon si aucun message d'erreur n'est rempli
  return Object.values(errors).every((message) => message === "");
}

// Si tout est bon, j'envoie et je vide le formulaire
function submit() {
  if (!validate()) return;
  emit("add-cve", { ...form, cvss: Number(form.cvss) });
  Object.assign(form, {
    id: "",
    title: "",
    cvss: "",
    stack: "",
    description: "",
  });
}
</script>

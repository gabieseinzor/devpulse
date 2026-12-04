import rawCves from "../data/cves.json";
import { ref, computed } from "vue";

const ID_PATTERN = /^CVE-\d{4}-\d{5}$/;
const ALLOWED_STACKS = ["Vue", "Node.js", "Docker", "SQL", "Autre"];
const STORAGE_KEY = "devpulse-pinned";

/**
 * Cleans a raw CVE entry.
 * @param {object} item - The raw entry.
 * @returns {object|null} The clean CVE, or null if id or title is invalid.
 */
export function normalizeCveItem(item) {
  // Rejet : l'entrée n'est pas un objet utilisable
  if (typeof item !== "object" || item === null) {
    return null;
  }

  // Rejet : l'id doit être du texte au format CVE-AAAA-NNNNN
  if (typeof item.id !== "string" || !ID_PATTERN.test(item.id)) {
    return null;
  }

  // Rejet : le titre doit être du texte non vide
  if (typeof item.title !== "string" || item.title.trim() === "") {
    return null;
  }

  // Correction : score valide entre 0 et 10, sinon valeur sûre 0
  const cvss =
    typeof item.cvss === "number" && item.cvss >= 0 && item.cvss <= 10
      ? item.cvss
      : 0;

  // Correction : stack dans la liste autorisée, sinon "Autre"
  const stack = ALLOWED_STACKS.includes(item.stack) ? item.stack : "Autre";

  // Correction : description absente, texte de remplacement par défaut
  const description =
    typeof item.description === "string" && item.description.trim() !== ""
      ? item.description
      : "Aucune description disponible.";

  // Correction : date optionnelle, texte vide si absente
  const publishedAt =
    typeof item.publishedAt === "string" ? item.publishedAt : "";

  // Rendu objet propre : tous les champs sont fiables à partir d'ici
  return {
    id: item.id,
    title: item.title,
    cvss,
    stack,
    description,
    publishedAt,
  };
}
/**
 * Provides the CVE list, the filters and the pinned CVE ids.
 * @returns {object} Reactive state and actions used by the interface.
 */
export function useCveFeed() {
  // La liste des CVE propres (les entrées invalides sont retirées)
  const cves = ref(
    rawCves.map(normalizeCveItem).filter((item) => item !== null),
  );

  // 1. Lire les CVE épinglées dans le navigateur
  function readPins() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  // liste des ids épinglés (au départ : ce qui est déjà sauvegardé)
  const pins = ref(readPins());

  const search = ref("");
  const severity = ref("Toutes"); // "Toutes" | "Critique" | "Élevée" | "Modérée"
  const stack = ref("Toutes"); // "Toutes" | "Vue" | "Node.js" | ...
  const pinnedOnly = ref(false);

  // sauvegarder les CVE épinglées dans le navigateur
  function savePins() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pins.value));
    } catch {
      // On ignore l'erreur
    }
  }

  // fonction toggle pour épingler ou désépingler une CVE
  function togglePin(id) {
    if (pins.value.includes(id)) {
      pins.value = pins.value.filter((pinnedId) => pinnedId !== id); // on retire
    } else {
      pins.value.push(id); // on ajoute
    }
    savePins();
  }

  // Ajoute l'alerte en tête de liste, après nettoyage
  function addCve(rawCve) {
    const clean = normalizeCveItem(rawCve);
    if (clean !== null) cves.value.unshift(clean);
  }

  // Remet tous les filtres à leur valeur de départ
  function resetFilters() {
    search.value = "";
    severity.value = "Toutes";
    stack.value = "Toutes";
    pinnedOnly.value = false;
  }

  function getSeverity(cvss) {
    if (cvss >= 9) return "Critique";
    if (cvss >= 7) return "Élevée";
    return "Modérée";
  }

  // La liste qu'on affiche : on garde seulement les CVE qui passent tous les filtres
  const filteredCves = computed(() => {
    return cves.value.filter((cve) => {
      // Ce que l'utilisateur a tapé, en minuscules
      const text = search.value.toLowerCase();

      // Rien tapé, ou le texte est dans l'id ou le titre
      const matchesSearch =
        text === "" ||
        cve.id.toLowerCase().includes(text) ||
        cve.title.toLowerCase().includes(text);

      // "Toutes", ou la sévérité de cette CVE est celle choisie
      const matchesSeverity =
        severity.value === "Toutes" || getSeverity(cve.cvss) === severity.value;

      // "Toutes", ou la stack de cette CVE est celle choisie
      const matchesStack =
        stack.value === "Toutes" || cve.stack === stack.value;

      // Case décochée, ou la CVE est dans mes épinglées
      const matchesPinned = !pinnedOnly.value || pins.value.includes(cve.id);

      // On garde la CVE seulement si tout est ok
      return matchesSearch && matchesSeverity && matchesStack && matchesPinned;
    });
  });

  // Nombre de CVE affichées après filtrage
  const displayedCount = computed(() => filteredCves.value.length);

  // Nombre de CVE critiques (score >= 9) parmi celles affichées
  const criticalCount = computed(
    () => filteredCves.value.filter((cve) => cve.cvss >= 9).length,
  );

  return {
    cves,
    pins,
    togglePin,
    search,
    severity,
    stack,
    pinnedOnly,
    filteredCves,
    displayedCount,
    resetFilters,
    criticalCount,
  };
}

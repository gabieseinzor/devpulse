const ID_PATTERN = /^CVE-\d{4}-\d{5}$/;
const ALLOWED_STACKS = ["Vue", "Node.js", "Docker", "SQL", "Autre"];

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

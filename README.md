# DevPulse

Petit tableau de bord pour suivre des failles de sécurité (CVE). Fait avec Vue 3, Vite et Vitest pour l'évaluation Eval-Vue-DevPulse.

## Lancer le projet

```bash
npm install
npm run dev
npm run test:unit
npm run build
```

## Hypothèses et choix

- L'id d'une CVE doit ressembler à `CVE-2026-10421` (4 chiffres, tiret, 5 chiffres). C'est le format du sujet.
- Si l'id ou le titre est manquant ou invalide, je jette l'entrée.
- Si le score est absent ou hors de 0 à 10, je mets `0.0`. Si la stack n'est pas dans la liste, je mets `Autre`.
- Le compteur de CVE critiques compte seulement celles qui sont affichées après les filtres.
- Les CVE « À patcher » sont gardées dans le `localStorage`. Si son contenu est cassé, l'appli repart avec une liste vide au lieu de planter.
- Le formulaire de déclaration (étape 3) n'a pas été réalisé dans le temps imparti.

## Jeu d'essai

| Scénario          | Donnée en entrée                                    | Résultat attendu                          | Résultat obtenu                                   |
| ----------------- | --------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| XSS               | description avec `<img src=x onerror=alert('XSS')>` | le texte s'affiche, rien ne s'exécute     | OK, le texte est affiché et il n'y a pas d'alerte |
| Entrée corrompue  | `cvss: null` et `stack: null`                       | CVE gardée, score 0.0, stack Autre        | OK, badge « Modérée (0.0) » et stack « Autre »    |
| Entrées invalides | id `CVE-2026-9`, une entrée sans id, une sans titre | les 3 sont écartées, il reste 5 CVE sur 8 | OK, « Total : 5 »                                 |
| Filtres combinés  | recherche `service` + sévérité `Critique`           | aucune CVE et un message vide             | à vérifier                                        |
| Formulaire        | id `CVE-26-1`                                       | message d'erreur sur le champ id          | non réalisé (manque de temps)                     |

## Note de veille sécurité

DevPulse shows text that comes from outside, like CVE descriptions.
This kind of text can hide code, and this is the base of an XSS attack.

My test data has this description: `<img src=x onerror=alert('XSS')>`.
If a page puts it in the HTML, the browser tries to load the image, fails,
and runs the `alert`. An attacker could run much worse code in the same way.

In Vue 3, `{{ }}` is safe: it changes `<` and `>` into harmless characters.
My page shows the tag as text, and no alert appears.
`v-html` does the opposite. It trusts the text and writes it as real HTML.
So I never use it on data I do not control.
If I really need it, I clean the text first with a tool like DOMPurify.

CSRF is a different risk. A hidden request from another site uses my login cookie
to do an action without my knowledge. DevPulse has no login and no server, so
it is safe for now. With a back-end, I would add a CSRF token to forms,
set cookies with `SameSite=Lax`, and let the server check the `Origin` header.

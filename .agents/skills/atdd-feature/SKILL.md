---
name: atdd-feature
description: >-
  Guides the implementation of new features or behavior changes in cubesat-ground
  using Acceptance Test-Driven Development (ATDD) with Playwright acceptance tests
  and Node.js unit tests. Use this skill whenever the user asks to add a feature,
  implement a user story, or change telemetry/UI behavior in ATDD.
---

# Développement en ATDD (Double Boucle)

Appliquer cette procédure pour toute nouvelle fonctionnalité ou évolution comportementale dans `cubesat-ground`.

## Étapes

### 1. Définir les critères d'acceptation
- Traduire la demande en 1 à 3 scénarios **Étant donné / Quand / Alors** (Given / When / Then) en utilisant le modèle [atdd-template.md](./references/atdd-template.md).
- Vérifier les impacts sur :
  - le format des trames (`v1` / `v2`) et les seuils (`BAT < 20`, `TEMP > 45`, `elevationDeg >= 15`),
  - l'interface opérateur (`src/index.html`, `src/app.js`).

### 2. Boucle externe : Test d'acceptation Playwright (RED)
- Ajouter un test d'acceptation dans `tests/e2e/station.spec.js` (ou un fichier dédié `tests/e2e/<feature>.spec.js`) décrivant le comportement utilisateur complet depuis `await page.goto("/")`.
- Exécuter uniquement les tests E2E pour confirmer l'état **RED** :
  ```bash
  npm run test:e2e
  ```
- Vérifier que l'échec correspond bien au comportement manquant (et non à une erreur de syntaxe ou de démarrage du serveur).

### 3. Boucle interne : Tests unitaires + Implémentation (RED → GREEN)
- Pour chaque règle métier pure (parseur, validation, calcul de passage) :
  1. Ajouter d'abord les cas nominaux et cas limites dans `tests/unit/telemetry.test.js` (ou `tests/unit/<module>.test.js`) avec `node:test` et `node:assert/strict`.
  2. Exécuter `npm run test:unit` pour confirmer l'échec (**RED**).
  3. Implémenter la logique pure dans `src/telemetry.js` (sans accès DOM) et relancer `npm run test:unit` jusqu'au vert (**GREEN**).
- Raccorder ensuite l'interface dans `src/index.html`, `src/styles.css` et `src/app.js` en conservant des imports ES Modules relatifs (`.js`) sans dépendance npm côté navigateur.

### 4. Validation complète et Refactoring
- Lancer la suite complète :
  ```bash
  npm test
  ```
- Refactoriser si nécessaire (extraction de fonctions pures, lisibilité) puis relancer `npm test` pour confirmer que tous les tests unitaires et Playwright passent sans régression.

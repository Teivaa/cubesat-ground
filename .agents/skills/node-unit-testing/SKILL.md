---
name: node-unit-testing
description: >-
  Guides writing, running, and maintaining Node.js native unit tests (node:test and
  node:assert/strict) in tests/unit/ for telemetry parsing and pass-window evaluation.
  Use this skill when testing or modifying pure domain logic in src/telemetry.js.
---

# Tests unitaires Node.js (`node:test`)

## Portée et outils

- Runner natif Node.js >= 22 : `node --test tests/unit/*.test.js` (`npm run test:unit`).
- Assertions : `import assert from "node:assert/strict";`.
- Cible principale : `src/telemetry.js` (`parseTelemetryFrame`, `evaluatePassWindow`).

## Contrat métier à couvrir

1. **`parseTelemetryFrame(rawLine)`** :
   - Trame `v1` (`SAT1|BAT:85|TEMP:21|MODE:NOMINAL`) → `{ valid: true, version: "v1", solarActive: null, ... }`.
   - Trame `v2` (`V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD`) → `{ valid: true, version: "v2", solarActive: true|false, ... }`.
   - Seuils d'alerte (`alert: true`) : `BAT < 20`, `TEMP > 45`, ou valeur numérique invalide.
   - Rejets (`valid: false, error`) : chaîne vide/non-string, identifiant satellite manquant, absence de champs, champ sans `:`, champs requis manquants.
2. **`evaluatePassWindow(elevationDeg, minElevationDeg = 15)`** :
   - Borne inférieure inclusive (`elevationDeg >= minElevationDeg` → `visible: true`).
   - Lève `Error("Élévation invalide")` si `elevationDeg` n'est pas un nombre valide (`NaN`, non-number).

## Étapes

1. **Écrire d'abord le test unitaire** dans `tests/unit/telemetry.test.js` (cas nominal + bornes + cas d'erreur) et lancer :
   ```bash
   npm run test:unit
   ```
2. **Implémenter / corriger dans `src/telemetry.js`** sans introduire de dépendance au DOM.
3. **Valider** : relancer `npm run test:unit` (ou `node --test tests/unit/telemetry.test.js`) et vérifier que tous les cas passent sans avertissement ni test ignoré.

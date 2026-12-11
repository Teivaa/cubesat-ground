# Règles pour `tests/`

Ce dossier structure la stratégie de tests en **ATDD** sur deux niveaux.

## Organisation

- `tests/e2e/*.spec.js` : **tests d'acceptation et fonctionnels** exécutés par Playwright (`@playwright/test`) contre `http://127.0.0.1:4173`.
- `tests/unit/*.test.js` : **tests unitaires** exécutés par Node.js natif (`node --test`) avec `node:assert/strict`.

## Règles ATDD

1. **Toujours commencer par le test d'acceptation** (`tests/e2e/`) lorsqu'une nouvelle fonctionnalité utilisateur ou un changement d'interface est demandé, et confirmer son échec avant d'implémenter.
2. **Couvrir la logique pure unitairement** (`tests/unit/`) avant de modifier `src/telemetry.js`, y compris les cas limites (chaînes vides, champs manquants, `NaN`, bornes `BAT = 20` / `19`, `TEMP = 45` / `46`, élévation `15°`).
3. **S'appuyer sur des sélecteurs robustes** dans Playwright : privilégier les rôles accessibles (`getByRole`, `role="status"`) et les identifiants explicites de `src/index.html` plutôt que des sélecteurs CSS fragiles liés au style.
4. **Tests indépendants et déterministes** : chaque test Playwright doit recharger l'état initial via `await page.goto("/")` et ne dépendre d'aucun test précédent ni d'un accès réseau externe.
5. **Ne jamais sauter ni assouplir un test** (`test.skip`, suppression d'assertion) pour obtenir un statut vert.

---
name: playwright-e2e
description: >-
  Guides writing, running, and debugging Playwright functional and acceptance tests
  in tests/e2e/ against the local http-server configured in playwright.config.js.
  Use this skill when creating or troubleshooting E2E acceptance tests, verifying UI
  selectors, or inspecting Playwright test failures.
---

# Tests fonctionnels et d'acceptation Playwright

## Configuration active (`playwright.config.js`)

- Dossier des specs : `./tests/e2e` (`*.spec.js`)
- `baseURL` : `http://127.0.0.1:4173`
- `webServer` : `npx http-server src -p 4173 -c-1` (réutilise le serveur local hors CI via `reuseExistingServer: !process.env.CI`)
- Timeout par test : `30_000 ms`, exécution headless.

## Sélecteurs de l'interface (`src/index.html`)

Privilégier les rôles accessibles ou les identifiants stables existants :
- Élévation antenne : `#elevation-input`
- Statut fenêtre de passage : `#pass-status` (`role="status"`, `data-visible="true"|"false"`)
- Formulaire & saisie trame : `#telemetry-form`, `#telemetry-input`, `button[type="submit"]`
- Retour utilisateur : `#feedback` (`role="status"`, classes `feedback ok`, `feedback alert`, `feedback error`)
- Tableau d'archivage : `#telemetry-rows` (`tr` avec 6 colonnes : Satellite, Format, Batterie, Température, Mode, État)

## Étapes

1. **Écrire un test isolé** dans `tests/e2e/` en commençant systématiquement par `await page.goto("/");` (l'historique en mémoire dans `src/app.js` est réinitialisé à chaque chargement).
2. **Exécuter les tests E2E** :
   - Toute la suite E2E : `npm run test:e2e`
   - Un fichier ciblé : `npx playwright test tests/e2e/station.spec.js`
   - Un test précis : `npx playwright test -g "nom du test"`
3. **Diagnostiquer un échec** :
   - Si Chromium manque localement : `npx playwright install --only-shell chromium` (ou `npx playwright install chromium`).
   - Consulter le rapport HTML généré dans `playwright-report/` via `npx playwright show-report`.
4. **Validation** : vérifier que `npm run test:e2e` se termine avec le code `0` sans tests ignorés (`skip`).

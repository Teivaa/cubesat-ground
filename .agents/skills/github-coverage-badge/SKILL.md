---
name: github-coverage-badge
description: >-
  Sets up self-hosted test coverage measurement, local SVG badge generation without
  third-party services, publication to a dedicated gh-pages branch via GitHub Actions,
  and README display using ?raw=true. Use this skill when the user asks to add a test
  coverage badge to a GitHub repository without relying on external services like
  Codecov, Coveralls, or Shields.io.
---

# Badge de couverture GitHub sans service tiers

Procédure réutilisable pour mesurer la couverture en CI, générer un badge SVG localement, le publier sur une branche dédiée `gh-pages` (sans polluer l'historique de `main`) et l'afficher dans `README.md` (compatible dépôts publics et privés via `?raw=true`).

## Étapes

### 1. Analyser le dépôt cible
- Identifier `<OWNER>/<REPO>` et la branche par défaut (`main` ou `master`) via `git remote -v` et `git branch -a`.
- Identifier le workflow CI existant (`.github/workflows/*.yml`) et vérifier si **GitHub Pages** est déjà utilisé pour déployer l'application principale (ex. `actions/deploy-pages`) afin de ne pas l'écraser.
- Identifier le runner de tests et le format de couverture disponible (LCOV, JaCoCo CSV, JSON…).

### 2. Produire le rapport de couverture en CI
- Configurer la commande de test pour générer un rapport exploitable dans un dossier ignoré par Git (vérifier que `coverage/` figure dans `.gitignore`) :
  - **Node.js (>= 22, runner natif)** :
    `node --test --experimental-test-coverage --test-coverage-include="src/**/*.js" --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info tests/**/*.test.js`
  - **Autres stacks** : produire `coverage/lcov.info` (Vitest, Jest, c8, pytest-cov…) ou le format natif (ex. JaCoCo CSV).
- Si le projet utilise `npm ci`, éviter d'ajouter de nouvelles dépendances npm si `package-lock.json` ne peut pas être régénéré localement.

### 3. Générer le badge SVG localement
- Pour un rapport **LCOV** dans un projet Node.js (>= 18), copier et adapter le script autonome zéro-dépendance [generate-coverage-badge.mjs](./scripts/generate-coverage-badge.mjs) (ex. dans `scripts/generate-coverage-badge.mjs`) :
  ```bash
  node scripts/generate-coverage-badge.mjs --lcov coverage/lcov.info --out coverage --include-prefix src/
  ```
  Il génère `<out>/badges/coverage.svg` et un rapport récapitulatif `<out>/index.html`.
- Pour Java/JaCoCo, utiliser `cicirello/jacoco-badge-generator@v2` vers `<report-dir>/badges`.

### 4. Publier sur la branche `gh-pages` dans GitHub Actions
- Ajouter au workflow CI/CD les étapes décrites dans [workflow-snippet.yml](./references/workflow-snippet.yml) :
  1. Dans le job de tests : exécuter la couverture, générer le badge (`if: always()` si `lcov.info` existe), puis téléverser le dossier `coverage/` en artefact (`actions/upload-artifact@v7`).
  2. Dans un job dédié `publish-coverage` (`needs` sur le job de tests, `if: github.event_name == 'push' && github.ref == 'refs/heads/<DEFAULT_BRANCH>'`, `permissions: contents: write`) :
     - `actions/checkout@v7` avec `persist-credentials: false`
     - `actions/download-artifact@v8`
     - `JamesIves/github-pages-deploy-action@v4` avec `token: ${{ secrets.GITHUB_TOKEN }}`, `branch: gh-pages`, `folder: coverage`, `clean: true`.
- Laisser tout job `deploy-pages` existant intact afin que la branche `gh-pages` héberge uniquement les badges/rapports sans casser le site principal.

### 5. Ajouter le badge au `README.md`
- Insérer le lien image pointant vers la branche `gh-pages` avec le paramètre `?raw=true` (évite les jetons temporaires expirables sur dépôt privé) :
  ```markdown
  [![Couverture de tests](https://github.com/<OWNER>/<REPO>/raw/gh-pages/badges/coverage.svg?raw=true)](https://github.com/<OWNER>/<REPO>/actions)
  ```
- Documenter les commandes locales et le job `publish-coverage` dans le `README.md`.

### 6. Validation
- Vérifier que `coverage/` est bien ignoré dans `.gitignore` et absent de `git status`.
- Valider la syntaxe de `package.json` et des workflows YAML modifiés, et exécuter le script de couverture localement si le runtime est présent (`npm run test:coverage && npm run coverage:badge`).
- Rappeler à l'utilisateur de vérifier sur GitHub que **Settings → Actions → General → Workflow permissions** autorise l'écriture (`contents: write`) pour créer/mettre à jour `gh-pages`.

---
name: ci-cd-verification
description: >-
  Verifies local parity with the GitHub Actions CI/CD workflow (.github/workflows/ci-cd.yml)
  and GitHub Pages static deployment constraints for src/. Use this skill before pushing
  to main, opening a pull request, or modifying CI workflow or package scripts.
---

# Vérification CI/CD et Déploiement GitHub Pages

## Pipeline de référence (`.github/workflows/ci-cd.yml`)

Le workflow se déclenche sur `push` et `pull_request` vers `main` :
1. Job `test-and-verify` (Ubuntu, Node.js `24`) :
   - `npm ci`
   - `npm run test:coverage` (tests unitaires + couverture LCOV dans `coverage/lcov.info`)
   - `npm run coverage:badge` (génération du badge SVG `coverage/badges/coverage.svg` et du rapport `coverage/index.html`)
   - `npx playwright install --with-deps --only-shell chromium`
   - `npm run test:e2e`
   - Upload des artefacts `coverage-report` et `playwright-report/` (en cas d'échec).
2. Job `deploy-pages` (uniquement sur `push` vers `main` après succès de `test-and-verify`) :
   - Empaquette et déploie **uniquement** le répertoire `src/` sur GitHub Pages.
3. Job `publish-coverage` (uniquement sur `push` vers `main` après succès de `test-and-verify`) :
   - Publie `coverage/` (dont `badges/coverage.svg`) sur la branche `gh-pages` sans service tiers.

## Étapes de contrôle avant push / PR

1. **Vérifier l'autonomie de `src/`** :
   - S'assurer qu'aucun fichier dans `src/` ne référence de chemin parent (`../`) ou de paquet `node_modules` (inaccessible une fois `src/` déployé seul sur GitHub Pages).
   - Vérifier que tous les liens dans `src/index.html` et imports ES Modules dans `src/*.js` sont relatifs à `src/` (`./styles.css`, `./app.js`, `./telemetry.js`).
2. **Vérifier l'état des dépendances** :
   - Si `package.json` a changé, vérifier que `package-lock.json` est à jour (`npm ci` en CI l'exige).
3. **Exécuter la suite complète** :
   ```bash
   npm test
   ```
4. **Vérifier l'état Git** :
   - Contrôler `git status` et `git diff` pour s'assurer qu'aucun artefact temporaire (`playwright-report/`, `test-results/`) n'est suivi à tort.

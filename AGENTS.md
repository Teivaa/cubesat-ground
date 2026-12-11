# CubeSat 3U — Station Sol MVP (`AGENTS.md`)

Ce fichier définit les règles de travail pour tout agent intervenant sur le dépôt `cubesat-ground`.

## Contexte et stack technique

- **Application** : interface web statique de station sol CubeSat 3U (réception, décodage `v1`/`v2`, évaluation de fenêtre de passage, archivage en mémoire).
- **Langage & Runtime** : JavaScript Vanilla en **ES Modules** (`"type": "module"` dans `package.json`), **Node.js >= 22**. Aucun bundler, transpiler ou framework frontend.
- **Serveur local** : `http-server src -p 4173 -c-1` (`npm start` -> `http://127.0.0.1:4173`).
- **Tests unitaires** : runner natif Node.js (`node --test tests/unit/*.test.js` via `npm run test:unit`) avec `node:assert/strict`.
- **Tests fonctionnels / E2E** : Playwright (`@playwright/test`, `playwright.config.js`, `npm run test:e2e`).
- **CI/CD** : `.github/workflows/ci-cd.yml` exécute `npm ci`, `npm run test:unit` puis `npm run test:e2e` sur chaque `push` / `pull_request` vers `main`, et déploie uniquement le dossier `src/` sur **GitHub Pages** lors d'un `push` sur `main`.

## Workflow ATDD (Acceptance Test-Driven Development)

Tout ajout ou modification de fonctionnalité doit suivre une **double boucle ATDD** :

1. **Critères d'acceptation** : formuler le comportement attendu en scénario **Étant donné / Quand / Alors** (Given / When / Then) avant d'écrire du code applicatif.
2. **Boucle externe (Test d'acceptation E2E — RED)** : écrire ou mettre à jour d'abord le test fonctionnel Playwright dans `tests/e2e/`. Exécuter `npm run test:e2e` pour vérifier qu'il échoue pour la raison attendue.
3. **Boucle interne (Tests unitaires + Code — RED → GREEN)** : pour toute règle métier (parsing, validation, seuils d'alerte, fenêtre de passage), écrire d'abord le test unitaire dans `tests/unit/`, vérifier l'échec avec `npm run test:unit`, puis implémenter le minimum nécessaire dans `src/`.
4. **Validation complète & Refactoring (GREEN)** : exécuter `npm test` (`npm run test:unit && npm run test:e2e`), refactoriser sans altérer les contrats, puis relancer `npm test`.

## Conventions et contraintes strictes

- **Déploiement statique (`src/`)** : GitHub Pages publie exclusivement `src/`. Tout code dans `src/` doit fonctionner directement dans un navigateur moderne avec des chemins relatifs (`./...`) et zéro dépendance npm importée côté navigateur.
- **Séparation domaine / DOM** : garder la logique métier pure dans `src/telemetry.js` (sans accès à `document`/`window`) et le câblage DOM dans `src/app.js`.
- **Langue du domaine** : les messages UI, titres de tests et commentaires métier sont rédigés en **français** (ex. `Trame v1 archivée pour SAT1`, `Passage actif`, `Hors fenêtre`).
- **Intégrité des tests** : ne jamais désactiver, contourner ou affaiblir une assertion de test pour faire passer la CI. Ne pas modifier les comportements hors périmètre sans demande explicite.
- **Commandes de vérification** :
  - `npm run test:unit` : tests unitaires Node.
  - `npm run test:e2e` : tests Playwright (démarre automatiquement `http-server` sur le port `4173`).
  - `npm test` : suite complète avant tout commit ou proposition de merge.

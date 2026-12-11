# Règles pour `src/`

Ce dossier contient les sources statiques déployées directement sur GitHub Pages.

## Contraintes techniques

- **ES Modules natifs navigateur** : utiliser des imports relatifs explicites avec extension `.js` (ex. `import { parseTelemetryFrame } from "./telemetry.js";`).
- **Zéro dépendance externe côté runtime** : ne jamais importer de paquet `node_modules` dans `src/` ; le dossier `src/` doit rester autonome lorsqu'il est servi par `http-server` ou GitHub Pages.
- **Découplage logique / interface** :
  - `src/telemetry.js` : fonctions pures et déterministes (`parseTelemetryFrame`, `evaluatePassWindow`), testables sous Node.js sans DOM.
  - `src/app.js` : manipulation du DOM via `initApp(doc = document)`, garde `if (typeof document !== "undefined")` conservée pour permettre un import sûr hors navigateur.
  - `src/index.html` & `src/styles.css` : conserver les attributs d'accessibilité (`role="status"`, `<label for=...>`) et les identifiants utilisés par les tests E2E (`#elevation-input`, `#pass-status`, `#telemetry-form`, `#telemetry-input`, `#feedback`, `#telemetry-rows`).

## Format métier de référence

- **Trame `v1`** : `SAT1|BAT:85|TEMP:21|MODE:NOMINAL`
- **Trame `v2`** : `V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD`
- **Seuils d'alerte** : `BAT < 20` ou `TEMP > 45` (ou valeurs critiques manquantes/invalides selon les règles de validation).
- **Fenêtre de passage** : visible si `elevationDeg >= minElevationDeg` (défaut `15°`).

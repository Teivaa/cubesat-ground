# Modèle de spécification ATDD

```markdown
## User Story / Besoin
En tant qu'opérateur de station sol, je veux <action> afin de <bénéfice>.

## Critères d'acceptation
- **Scénario 1 (Nominal)** :
  - **Étant donné** que la station sol est ouverte sur `/`
  - **Quand** l'opérateur <action utilisateur / trame saisie>
  - **Alors** <résultat visible dans #feedback / #pass-status / #telemetry-rows>
- **Scénario 2 (Erreur / Cas limite)** :
  - **Étant donné** <précondition>
  - **Quand** <entrée invalide ou borne critique>
  - **Alors** <message d'erreur ou alerte attendue, sans archivage invalide>
```

## Mapping vers les fichiers du projet

| Couche | Fichier cible | Outil |
| :--- | :--- | :--- |
| Acceptation / UI | `tests/e2e/*.spec.js` | `@playwright/test` |
| Logique métier pure | `tests/unit/*.test.js` → `src/telemetry.js` | `node --test` + `node:assert/strict` |
| Interface statique | `src/index.html`, `src/app.js`, `src/styles.css` | ES Modules + `http-server` |

import { test, expect } from "@playwright/test";

test("affiche la fenêtre de passage et archive une trame décodée", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Station Sol CubeSat 3U/i })).toBeVisible();
  await expect(page.locator("#pass-status")).toContainText("Passage actif");

  await page.fill("#telemetry-input", "SAT1|BAT:75|TEMP:25|MODE:NOMINAL");
  await page.click('button[type="submit"]');

  await expect(page.locator("#feedback")).toContainText("Trame v1 archivée pour SAT1");
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(1);
  await expect(page.locator("#telemetry-rows")).toContainText("75%");
  await expect(page.locator("#telemetry-rows")).toContainText("25°C");
});

test("signale une erreur sur une trame mal formée", async ({ page }) => {
  await page.goto("/");

  await page.fill("#telemetry-input", "CHAMP_SANS_DEUX_POINTS");
  await page.click('button[type="submit"]');

  await expect(page.locator("#feedback")).toContainText("Erreur :");
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(0);
});

test("compte les trames en alerte et filtre le journal sur les alertes uniquement", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#alert-count")).toContainText("Trames en alerte : 0");

  await page.fill("#telemetry-input", "SAT1|BAT:85|TEMP:22|MODE:NOMINAL");
  await page.click('button[type="submit"]');

  await page.fill("#telemetry-input", "SAT2|BAT:15|TEMP:25|MODE:SAFE");
  await page.click('button[type="submit"]');

  await page.fill("#telemetry-input", "V2|SAT3|BAT:70|TEMP:50|SOLAR:1|MODE:PAYLOAD");
  await page.click('button[type="submit"]');

  await expect(page.locator("#alert-count")).toContainText("Trames en alerte : 2");
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(3);

  await page.getByLabel("Afficher uniquement les alertes").check();

  await expect(page.locator("#telemetry-rows tr")).toHaveCount(2);
  await expect(page.locator("#telemetry-rows")).toContainText("SAT2");
  await expect(page.locator("#telemetry-rows")).toContainText("SAT3");
  await expect(page.locator("#telemetry-rows")).not.toContainText("SAT1");
  await expect(page.locator("#alert-count")).toContainText("Trames en alerte : 2");

  await page.getByLabel("Afficher uniquement les alertes").uncheck();
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(3);
});

test("conserve le filtre actif lors de l'archivage d'une nouvelle trame", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Afficher uniquement les alertes").check();

  await page.fill("#telemetry-input", "SAT1|BAT:80|TEMP:20|MODE:NOMINAL");
  await page.click('button[type="submit"]');

  await expect(page.locator("#feedback")).toContainText("Trame v1 archivée pour SAT1");
  await expect(page.locator("#alert-count")).toContainText("Trames en alerte : 0");
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(0);

  await page.fill("#telemetry-input", "SAT4|BAT:18|TEMP:24|MODE:SAFE");
  await page.click('button[type="submit"]');

  await expect(page.locator("#alert-count")).toContainText("Trames en alerte : 1");
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(1);
  await expect(page.locator("#telemetry-rows")).toContainText("SAT4");

  await page.getByLabel("Afficher uniquement les alertes").uncheck();
  await expect(page.locator("#telemetry-rows tr")).toHaveCount(2);
});

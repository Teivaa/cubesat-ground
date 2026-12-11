import test from "node:test";
import assert from "node:assert/strict";
import {
  parseTelemetryFrame,
  evaluatePassWindow,
  countAlertFrames,
  filterTelemetryFrames,
} from "../../src/telemetry.js";

test("parse une trame v1 nominale", () => {
  const res = parseTelemetryFrame("SAT1|BAT:85|TEMP:21|MODE:NOMINAL");
  assert.equal(res.valid, true);
  assert.equal(res.version, "v1");
  assert.equal(res.satId, "SAT1");
  assert.equal(res.battery, 85);
  assert.equal(res.temp, 21);
  assert.equal(res.alert, false);
});

test("parse une trame v2 avec champ SOLAR", () => {
  const res = parseTelemetryFrame("V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD");
  assert.equal(res.valid, true);
  assert.equal(res.version, "v2");
  assert.equal(res.solarActive, true);
  assert.equal(res.alert, false);
});

test("déclenche une alerte si batterie faible", () => {
  const res = parseTelemetryFrame("SAT1|BAT:15|TEMP:22|MODE:SAFE");
  assert.equal(res.valid, true);
  assert.equal(res.alert, true);
});

test("rejette une trame vide", () => {
  const res = parseTelemetryFrame("   ");
  assert.equal(res.valid, false);
});

test("rejette une trame sans |", () => {
  const res = parseTelemetryFrame("FOO");
  assert.equal(res.valid, false);
});

test("évalue correctement la fenêtre de passage", () => {
  assert.equal(evaluatePassWindow(20, 15).visible, true);
  assert.equal(evaluatePassWindow(10, 15).visible, false);
});

test("rejette une trame v1 tronquée sans champ TEMP", () => {
const res = parseTelemetryFrame("SAT1|BAT:80|MODE:NOMINAL");
assert.equal(res.valid, false);
});

test("compte les trames en alerte dans une liste", () => {
  const frames = [
    parseTelemetryFrame("SAT1|BAT:20|TEMP:45|MODE:NOMINAL"),
    parseTelemetryFrame("SAT2|BAT:19|TEMP:25|MODE:SAFE"),
    parseTelemetryFrame("V2|SAT3|BAT:75|TEMP:46|SOLAR:1|MODE:PAYLOAD"),
  ];

  assert.equal(countAlertFrames([]), 0);
  assert.equal(countAlertFrames(frames), 2);
});

test("filtre uniquement les trames en alerte lorsque alertsOnly est actif", () => {
  const nominal = parseTelemetryFrame("SAT1|BAT:80|TEMP:22|MODE:NOMINAL");
  const lowBat = parseTelemetryFrame("SAT2|BAT:15|TEMP:22|MODE:SAFE");
  const highTemp = parseTelemetryFrame("V2|SAT3|BAT:60|TEMP:50|SOLAR:0|MODE:SAFE");
  const frames = [nominal, lowBat, highTemp];

  const all = filterTelemetryFrames(frames);
  assert.equal(all.length, 3);
  assert.notEqual(all, frames);

  const alerts = filterTelemetryFrames(frames, { alertsOnly: true });
  assert.deepEqual(alerts, [lowBat, highTemp]);

  assert.deepEqual(filterTelemetryFrames([nominal], { alertsOnly: true }), []);
});

test("lève une erreur si la liste de trames est invalide", () => {
  assert.throws(() => countAlertFrames(null), { message: "Liste de trames invalide" });
  assert.throws(() => filterTelemetryFrames("invalide"), { message: "Liste de trames invalide" });
});

import {
  parseTelemetryFrame,
  evaluatePassWindow,
  countAlertFrames,
  filterTelemetryFrames,
} from "./telemetry.js";

export function initApp(doc = document) {
  const history = [];
  const form = doc.getElementById("telemetry-form");
  const input = doc.getElementById("telemetry-input");
  const elevationInput = doc.getElementById("elevation-input");
  const passStatus = doc.getElementById("pass-status");
  const feedback = doc.getElementById("feedback");
  const alertCountEl = doc.getElementById("alert-count");
  const filterAlertsInput = doc.getElementById("filter-alerts");
  const tbody = doc.getElementById("telemetry-rows");

  if (!form || !input || !tbody) return;

  const updatePass = () => {
    const elev = Number(elevationInput?.value ?? 0);
    try {
      const res = evaluatePassWindow(elev);
      passStatus.textContent = res.visible
        ? `Passage actif (${res.elevationDeg}° ≥ ${res.minElevationDeg}°)`
        : `Hors fenêtre (${res.elevationDeg}° < ${res.minElevationDeg}°)`;
      passStatus.dataset.visible = String(res.visible);
    } catch (err) {
      passStatus.textContent = err.message;
    }
  };

  const renderJournal = () => {
    const alertCount = countAlertFrames(history);
    if (alertCountEl) {
      alertCountEl.textContent = `Trames en alerte : ${alertCount}`;
      alertCountEl.dataset.alertCount = String(alertCount);
      alertCountEl.className = alertCount > 0 ? "alert-count has-alerts" : "alert-count";
    }

    const alertsOnly = Boolean(filterAlertsInput?.checked);
    const visibleFrames = filterTelemetryFrames(history, { alertsOnly });

    tbody.innerHTML = visibleFrames
      .map(
        (item) => `
        <tr${item.alert ? ' class="row-alert"' : ""}>
          <td>${item.satId}</td>
          <td>${item.version}</td>
          <td>${Number.isNaN(item.battery) ? "N/A" : `${item.battery}%`}</td>
          <td>${Number.isNaN(item.temp) ? "N/A" : `${item.temp}°C`}</td>
          <td>${item.mode}</td>
          <td>${item.alert ? "ALERTE" : "OK"}</td>
        </tr>`
      )
      .join("");
  };

  elevationInput?.addEventListener("input", updatePass);
  filterAlertsInput?.addEventListener("change", renderJournal);
  updatePass();
  renderJournal();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const parsed = parseTelemetryFrame(input.value);

    if (!parsed.valid) {
      feedback.textContent = `Erreur : ${parsed.error}`;
      feedback.className = "feedback error";
      return;
    }

    history.unshift(parsed);
    feedback.textContent = parsed.alert
      ? `Alerte détectée sur ${parsed.satId} (${parsed.version})`
      : `Trame ${parsed.version} archivée pour ${parsed.satId}`;
    feedback.className = parsed.alert ? "feedback alert" : "feedback ok";

    renderJournal();
    input.value = "";
  });
}

if (typeof document !== "undefined") {
  initApp(document);
}

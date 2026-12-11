import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const opts = {
    lcov: "coverage/lcov.info",
    out: "coverage",
    includePrefix: "",
    label: "coverage",
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--lcov" && argv[i + 1]) opts.lcov = argv[++i];
    else if (arg === "--out" && argv[i + 1]) opts.out = argv[++i];
    else if (arg === "--include-prefix" && argv[i + 1]) opts.includePrefix = argv[++i];
    else if (arg === "--label" && argv[i + 1]) opts.label = argv[++i];
  }

  return opts;
}

/**
 * Parse un contenu au format LCOV et agrège les métriques de couverture.
 */
export function parseLcov(lcovContent, includePrefix = "") {
  const records = [];
  let current = null;

  for (const rawLine of lcovContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("SF:")) {
      current = {
        file: line.slice(3).replace(/\\/g, "/"),
        linesFound: 0,
        linesHit: 0,
        functionsFound: 0,
        functionsHit: 0,
        branchesFound: 0,
        branchesHit: 0,
      };
    } else if (current && line.startsWith("LF:")) {
      current.linesFound = Number(line.slice(3)) || 0;
    } else if (current && line.startsWith("LH:")) {
      current.linesHit = Number(line.slice(3)) || 0;
    } else if (current && line.startsWith("FNF:")) {
      current.functionsFound = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("FNH:")) {
      current.functionsHit = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("BRF:")) {
      current.branchesFound = Number(line.slice(4)) || 0;
    } else if (current && line.startsWith("BRH:")) {
      current.branchesHit = Number(line.slice(4)) || 0;
    } else if (line === "end_of_record" && current) {
      records.push(current);
      current = null;
    }
  }

  const normalizedPrefix = includePrefix.replace(/\\/g, "/").replace(/^\/+/, "");
  const filtered = normalizedPrefix
    ? records.filter(
        (rec) =>
          rec.file.startsWith(normalizedPrefix) ||
          rec.file.includes(`/${normalizedPrefix}`)
      )
    : records;
  const selected = filtered.length > 0 ? filtered : records;

  const totals = selected.reduce(
    (acc, rec) => ({
      linesFound: acc.linesFound + rec.linesFound,
      linesHit: acc.linesHit + rec.linesHit,
      functionsFound: acc.functionsFound + rec.functionsFound,
      functionsHit: acc.functionsHit + rec.functionsHit,
      branchesFound: acc.branchesFound + rec.branchesFound,
      branchesHit: acc.branchesHit + rec.branchesHit,
    }),
    {
      linesFound: 0,
      linesHit: 0,
      functionsFound: 0,
      functionsHit: 0,
      branchesFound: 0,
      branchesHit: 0,
    }
  );

  const linePct =
    totals.linesFound > 0 ? (totals.linesHit / totals.linesFound) * 100 : 0;

  return { files: selected, totals, linePct };
}

function getBadgeColor(percentage) {
  if (percentage >= 80) return "#4c1";
  if (percentage >= 60) return "#dfb317";
  if (percentage >= 40) return "#fe7d37";
  return "#e05d44";
}

function formatPct(value) {
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderCoverageBadgeSvg(percentage, label = "coverage") {
  const valueText = formatPct(percentage);
  const color = getBadgeColor(percentage);
  const leftWidth = Math.max(58, label.length * 7 + 14);
  const rightWidth = Math.max(44, valueText.length * 7 + 14);
  const totalWidth = leftWidth + rightWidth;
  const leftCenterX = Math.round((leftWidth / 2) * 10);
  const rightCenterX = Math.round((leftWidth + rightWidth / 2) * 10);
  const aria = escapeXml(`${label}: ${valueText}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${aria}">
  <title>${aria}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="20" fill="#555"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">
    <text aria-hidden="true" x="${leftCenterX}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)">${escapeXml(label)}</text>
    <text x="${leftCenterX}" y="140" transform="scale(.1)">${escapeXml(label)}</text>
    <text aria-hidden="true" x="${rightCenterX}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)">${escapeXml(valueText)}</text>
    <text x="${rightCenterX}" y="140" transform="scale(.1)">${escapeXml(valueText)}</text>
  </g>
</svg>
`;
}

function renderHtmlReport(summary) {
  const ratioPct = (hit, found) => (found > 0 ? formatPct((hit / found) * 100) : "N/A");
  const rows = summary.files
    .map(
      (f) => `        <tr>
          <td>${escapeXml(f.file)}</td>
          <td>${f.linesHit} / ${f.linesFound} (${ratioPct(f.linesHit, f.linesFound)})</td>
          <td>${f.functionsHit} / ${f.functionsFound} (${ratioPct(f.functionsHit, f.functionsFound)})</td>
          <td>${f.branchesHit} / ${f.branchesFound} (${ratioPct(f.branchesHit, f.branchesFound)})</td>
        </tr>`
    )
    .join("\n");

  const t = summary.totals;
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rapport de couverture</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 880px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
      h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
      .meta { margin-bottom: 1.5rem; color: #4b5563; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #d1d5db; padding: 0.6rem 0.75rem; text-align: left; }
      th { background: #f3f4f6; }
      tfoot td { font-weight: 600; background: #f9fafb; }
    </style>
  </head>
  <body>
    <h1>Rapport de couverture des tests</h1>
    <p class="meta">Couverture globale des lignes : <strong>${formatPct(summary.linePct)}</strong> <img src="./badges/coverage.svg" alt="Couverture" style="vertical-align: middle;" /></p>
    <table>
      <thead>
        <tr>
          <th>Fichier</th>
          <th>Lignes</th>
          <th>Fonctions</th>
          <th>Branches</th>
        </tr>
      </thead>
      <tbody>
${rows}
      </tbody>
      <tfoot>
        <tr>
          <td>Total</td>
          <td>${t.linesHit} / ${t.linesFound} (${ratioPct(t.linesHit, t.linesFound)})</td>
          <td>${t.functionsHit} / ${t.functionsFound} (${ratioPct(t.functionsHit, t.functionsFound)})</td>
          <td>${t.branchesHit} / ${t.branchesFound} (${ratioPct(t.branchesHit, t.branchesFound)})</td>
        </tr>
      </tfoot>
    </table>
  </body>
</html>
`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const lcovPath = path.resolve(opts.lcov);
  const outDir = path.resolve(opts.out);
  const badgePath = path.join(outDir, "badges", "coverage.svg");
  const htmlPath = path.join(outDir, "index.html");

  if (!fs.existsSync(lcovPath)) {
    console.error(`Fichier LCOV introuvable : ${lcovPath}`);
    process.exit(1);
  }

  const summary = parseLcov(fs.readFileSync(lcovPath, "utf8"), opts.includePrefix);
  fs.mkdirSync(path.dirname(badgePath), { recursive: true });
  fs.writeFileSync(badgePath, renderCoverageBadgeSvg(summary.linePct, opts.label), "utf8");
  fs.writeFileSync(htmlPath, renderHtmlReport(summary), "utf8");

  console.log(
    `Badge généré (${formatPct(summary.linePct)} — ${summary.totals.linesHit}/${summary.totals.linesFound} lignes) : ${badgePath}`
  );
}

main();

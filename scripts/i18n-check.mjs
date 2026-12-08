// Comprueba que todas las claves usadas con t("...") existen en ES y EN.
// Uso: node scripts/i18n-check.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = "src";
const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f)) files.push(p);
  }
})(ROOT);

// Claves usadas en la interfaz
const used = new Set();
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) used.add(m[1]);
  for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/\bt\(\s*`([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*)\.\$\{/g)) used.add(m[1].replace(/\.$/, "") + ".*");
}

const dict = (p) =>
  new Set([...fs.readFileSync(p, "utf8").matchAll(/^\s*"([a-zA-Z0-9_.]+)":/gm)].map((m) => m[1]));

const es = dict("src/i18n/es.ts");
const en = dict("src/i18n/en.ts");

// Prefijos dinámicos que la interfaz resuelve con claves concretas
const DYNAMIC = {
  "crit.*": ["crit.salary", "crit.geo", "crit.overlap", "crit.hours", "crit.recency", "crit.relevance", "crit.seniority", "crit.experience", "crit.fit"],
  "geo.*": [
    "geo.worldwide", "geo.spain_ok", "geo.europe_ok", "geo.limited_us", "geo.limited_geo", "geo.no_geo_info",
    "geo.residency_required", "geo.work_authorization_required", "geo.visa_not_sponsored", "geo.us_persons_only",
    "geo.explicit_exclusion", "geo.timezone_restricted", "geo.timezone_insufficient", "geo.timezone_low",
    "geo.timezone_ok", "geo.contractor_hint", "geo.eor_hint", "geo.contractor_route", "geo.soft_us_signal",
  ],
  "verdict.*": ["verdict.ok", "verdict.conditional", "verdict.unknown", "verdict.blocked"],
  "level.*": ["level.junior", "level.mid", "level.senior", "level.lead", "level.unknown"],
  "source.*": [],
};

const problems = [];
for (const key of used) {
  const keys = DYNAMIC[key] ?? [key];
  for (const k of keys) {
    if (!es.has(k)) problems.push(`ES falta: ${k}`);
    if (!en.has(k)) problems.push(`EN falta: ${k}`);
  }
}

console.log(problems.length ? problems.join("\n") : "OK: todas las claves usadas existen en ES y EN");
console.log(`(claves usadas: ${used.size} | es: ${es.size} | en: ${en.size})`);

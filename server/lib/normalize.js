import { stripHtml, clamp } from "./util.js";
import { normalizeSalary, salaryMid } from "./salary.js";
import { analyzeGeo, tzOffsetMinutes } from "./geo.js";
import { detectSeniority, detectExperience, detectHours, detectContract, detectStack } from "./detect.js";

const SENIORITY_MAP = {
  junior: "junior",
  "entry-level": "junior",
  entry: "junior",
  mid: "mid",
  midweight: "mid",
  "mid-level": "mid",
  senior: "senior",
  lead: "lead",
  executive: "lead",
  principal: "lead",
  staff: "lead",
};

/** Convierte el job "raw" de cada fuente al formato común de MantiJob. */
export function normalizeJob(raw, source, profile = {}) {
  const title = (raw.title || "").trim();
  const company = (raw.company || "").trim() || "—";
  const descriptionText = clamp(stripHtml(raw.description || ""), 4000);
  const locationText = raw.location || "";
  const geoField = raw.geoField ?? locationText;

  // --- Salario ---
  const salary = normalizeSalary({
    text: raw.salaryText,
    min: raw.salaryMin,
    max: raw.salaryMax,
    currency: raw.salaryCurrency,
    period: raw.salaryPeriod,
  });

  // --- Geo: primero datos estructurados (Himalayas) y después texto ---
  let geo = analyzeGeo(
    { locationText, title, description: `${descriptionText}`, geoField },
    profile
  );

  const st = raw.structured || {};
  if (Array.isArray(st.locationRestrictions)) {
    geo = applyStructuredCountries(geo, st.locationRestrictions, profile);
  }
  if (Array.isArray(st.timezoneRestrictions) && st.timezoneRestrictions.length) {
    geo = applyStructuredTimezones(geo, st.timezoneRestrictions, profile);
  }

  // --- Atributos detectados ---
  const seniority =
    (st.seniority && SENIORITY_MAP[String(st.seniority).toLowerCase()]) || detectSeniority(title);

  const experience = detectExperience(`${title} ${descriptionText}`) || detectExperience(title);
  const hoursPerWeek = detectHours(descriptionText) ?? detectHours(title);
  let contract = detectContract(`${title} ${descriptionText}`);
  if (Array.isArray(st.employmentTypes) || st.employmentType) {
    const et = String(st.employmentType || st.employmentTypes?.[0] || "").toLowerCase();
    if (/contract|freelance|temporary/.test(et) && !contract.includes("autonomous")) contract = [...contract, "autonomous"];
    if (/full time|permanent/.test(et) && !contract.includes("direct")) contract = [...contract, "direct"];
  }
  const stack = detectStack(`${title} ${(raw.tags || []).join(" ")} ${descriptionText.slice(0, 600)}`);

  const regions = geo.regions;
  const remote = raw.remote ?? true;

  return {
    id: `${source.key}:${raw.sourceId ?? slugOf(title + company)}`,
    source: source.key,
    sourceName: source.name,
    sourceRegion: source.region,
    title,
    company,
    location: locationText || (regions.includes("worldwide") ? "Worldwide" : ""),
    url: raw.url || "",
    applyUrl: raw.applyUrl || raw.url || "",
    description: descriptionText,
    excerpt: (raw.excerpt || descriptionText.slice(0, 240)).slice(0, 300),
    tags: (raw.tags || []).slice(0, 12),
    stack,
    postedAt: raw.postedAt || null,
    remote,
    regions,
    geo: {
      verdict: geo.verdict,
      reasons: geo.reasons,
      overlap: geo.overlap,
      overlapBest: geo.overlapBest,
      worldwide: geo.worldwide,
      zones: geo.zones,
    },
    salary: { ...salary, mid: salaryMid(salary) },
    seniority,
    experience,
    hoursPerWeek,
    contract,
    demo: !!raw.demo,
  };
}

function applyStructuredCountries(geo, countries, profile) {
  const list = countries.map((c) => String(c).toLowerCase());
  const has = (needle) => list.some((c) => c.includes(needle));
  const worldwide = list.length === 0;
  const es = has("spain") || has("españa");
  const eu =
    es ||
    has("france") || has("germany") || has("italy") || has("portugal") || has("netherlands") ||
    has("belgium") || has("austria") || has("poland") || has("sweden") || has("denmark") ||
    has("finland") || has("ireland") || has("united kingdom") || has("czechia") || has("norway");
  const us = has("united states");

  const regions = [...new Set([...(worldwide ? ["worldwide"] : []), ...(es ? ["es"] : []), ...(eu ? ["eu"] : []), ...(us ? ["us"] : []), ...(list.length && !worldwide && !es && !eu && !us ? ["other"] : [])])];
  if (!regions.length) regions.push("other");

  const reasons = geo.reasons.filter((r) => r.code !== "no_geo_info" && r.code !== "limited_geo");
  const inProfile = worldwide || es || eu;
  const limitedTo = countries.slice(0, 4).join(", ") + (countries.length > 4 ? ` (+${countries.length - 4})` : "");
  if (worldwide) reasons.unshift({ code: "worldwide", quote: "Restricciones de país: ninguna" });
  else if (es) reasons.unshift({ code: "spain_ok", quote: `Contratan en: ${limitedTo}` });
  else if (eu) reasons.unshift({ code: "europe_ok", quote: `Contratan en: ${limitedTo}` });
  else reasons.push({ code: "limited_geo", quote: `Solo: ${limitedTo}` });

  let verdict = inProfile ? "ok" : "conditional";
  if (geo.verdict === "blocked") verdict = "blocked"; // las frases duras mandan

  return {
    ...geo,
    verdict,
    regions,
    worldwide,
    reasons,
  };
}

function applyStructuredTimezones(geo, offsets, profile) {
  const zone = profile.zone || "Europe/Madrid";
  const now = new Date();
  const myOffset = tzOffsetMinutes(zone, now) / 60;
  const allowed = offsets.map((o) => Number(o));
  const inList = allowed.some((o) => Math.abs(o - myOffset) < 0.6);
  const reasons = [...geo.reasons];
  if (!inList) {
    reasons.push({ code: "timezone_insufficient", quote: `Husos admitidos: ${allowed[0]}…${allowed[allowed.length - 1]} UTC; tu zona: UTC${myOffset >= 0 ? "+" : ""}${myOffset}` });
    return { ...geo, verdict: "blocked", overlap: 0, overlapBest: 0, reasons };
  }
  reasons.push({ code: "timezone_ok", quote: `Tu UTC${myOffset >= 0 ? "+" : ""}${myOffset} está entre los husos admitidos` });
  return { ...geo, reasons };
}

export function slugOf(s = "") {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

/** Dedupe por URL y por título+empresa. */
export function dedupe(jobs) {
  const seen = new Set();
  const out = [];
  for (const j of jobs) {
    const key = (j.url && j.url.replace(/[?#].*$/, "")) || `${j.title.toLowerCase()}|${j.company.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(j);
  }
  return out;
}

import express from "express";
import path from "node:path";
import fs from "node:fs";
import { loadEnv } from "./lib/util.js";
import { activeSources, sourceStatus } from "./sources/index.js";
import { normalizeJob, dedupe } from "./lib/normalize.js";
import { cacheGetOrSet } from "./lib/cache.js";
import { MANUAL_SEARCHES } from "./data/manual-searches.js";
import { DEMO_SOURCE, DEMO_JOBS_RAW } from "./data/demo.js";
import { refreshFx, fxInfo, NET_TO_GROSS } from "./lib/salary.js";

loadEnv();

// Tipos de cambio del BCE: se piden al arrancar y luego cada 24 h.
refreshFx();
setInterval(refreshFx, 24 * 60 * 60 * 1000).unref?.();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.get("/api/health", (_req, res) => res.json({ ok: true, now: new Date().toISOString() }));

app.get("/api/rates", (_req, res) => res.json({ rates: fxInfo(), netFactor: NET_TO_GROSS }));

app.get("/api/sources", (_req, res) => res.json({ sources: sourceStatus() }));

app.get("/api/manual-searches", (_req, res) => res.json({ categories: MANUAL_SEARCHES }));

/**
 * Agrega todas las fuentes, normaliza y clasifica geo.
 * Query: search, regions (es,eu,us,worldwide,latam,other), zone, minOverlap
 */
app.get("/api/jobs", async (req, res) => {
  const search = String(req.query.search || "").slice(0, 80);
  const regions = String(req.query.regions || "").split(",").filter(Boolean);
  const zone = String(req.query.zone || "Europe/Madrid");
  const minOverlap = Number(req.query.minOverlap) || 4;

  const profile = { zone, minOverlap, workStart: 9, workEnd: 17 };
  const cacheKey = `jobs:${JSON.stringify({ search, regions, zone, minOverlap })}`;

  try {
    const payload = await cacheGetOrSet(
      cacheKey,
      async () => {
        const sources = activeSources();
        const jobs = [];
        const status = [];

        const results = await Promise.allSettled(
          sources.map(async (s) => {
            const opts = { search, limit: 60, regions };
            if (s.key === "adzuna") opts.countries = adzunaCountries(regions);
            if (s.key === "jobicy") opts.geo = jobicyGeo(regions);
            if (process.env.MANTI_DEBUG) console.log("[opts]", s.key, JSON.stringify(opts));
            const list = await s.fetch(opts);
            if (!list.length) console.warn(`[MantiJob] ${s.key}: 0 ofertas (respuesta vacia)`);
            status.push({ key: s.key, name: s.name, ok: true, count: list.length });
            return list.map((raw) => normalizeJob(raw, s, profile));
          })
        );

        results.forEach((r, i) => {
          if (r.status === "fulfilled") jobs.push(...r.value);
          else status.push({ key: sources[i].key, name: sources[i].name, ok: false, count: 0, error: String(r.reason?.message || r.reason).slice(0, 160) });
        });

        const failedAll = status.every((s) => !s.ok);
        const final = dedupe(jobs);
        if (failedAll || !final.length) {
          const demo = DEMO_JOBS_RAW.map((raw) => normalizeJob(raw, DEMO_SOURCE, profile));
          return { jobs: demo, sources: status, demo: true, fetchedAt: new Date().toISOString() };
        }
        return { jobs: final, sources: status.sort((a, b) => Number(b.ok) - Number(a.ok)), demo: false, fetchedAt: new Date().toISOString() };
      },
      15 * 60 * 1000
    );

    res.json({ ...payload, cached: !!payload.cached, query: { search, regions, zone, minOverlap } });
  } catch (err) {
    console.error("[MantiJob] /api/jobs error:", err);
    const demo = DEMO_JOBS_RAW.map((raw) => normalizeJob(raw, DEMO_SOURCE, profile));
    res.status(200).json({ jobs: demo, sources: [], demo: true, fetchedAt: new Date().toISOString(), error: String(err.message || err) });
  }
});

function adzunaCountries(regions = []) {
  if (regions.includes("us")) return ["us"];
  if (regions.includes("es")) return ["es", "gb"];
  if (regions.includes("eu")) return ["de", "fr", "gb"];
  return ["es", "gb"];
}

function jobicyGeo(regions = []) {
  if (regions.includes("us")) return "usa";
  if (regions.includes("eu")) return "europe";
  return "";
}

// --- Estáticos: build de producción ---
const dist = path.resolve(process.cwd(), "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}

app.listen(PORT, () => {
  const active = activeSources().length;
  console.log(`MantiJob API -> http://localhost:${PORT} (fuentes activas: ${active}/${sourceStatus().length})`);
});
